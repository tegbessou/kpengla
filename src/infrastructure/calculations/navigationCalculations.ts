import type { Aircraft } from '../../domain/aircraft'
import type { Shuffle } from '../../domain/briefing'
import type { AskedValue, Calculation } from '../../domain/calculation'
import { baseFactor, compassRose, flightMinutes, fuelFor, greatestDrift } from '../../domain/navigation'
import type { Draw } from '../../domain/radioConditions'

const DISTANCES = [10, 15, 20, 25, 30, 35, 40, 45, 50]
const DIVERSION_DISTANCES = [10, 15, 20, 25, 30, 35, 40]
const FIRST_LEGS = [10, 15, 20]
const ROUTES = Array.from({ length: 72 }, (_, index) => (index + 1) * 5)
const WINDS = [10, 15, 20, 25]
const DIVERSION_WINDS = [10, 15, 20]
const MINUTES_LEFT = [30, 40, 45, 50, 60, 75]
const RESERVES_LEFT = [0.5, 1.6, 2.2]
const DELAYS = [-2, -1, 1, 2, 3, 4]
const EARLIEST = 0.7
const LATEST = 1.35
const FINAL_RESERVE_MINUTES = 30
const DRIFT_TOLERANCE = 2

const SHARE_OF_GREATEST_DRIFT = [
  { angle: 30, share: 0.5 },
  { angle: 45, share: 0.7 },
  { angle: 60, share: 0.9 },
  { angle: 90, share: 1 },
]

const BASE_FACTOR = 'Facteur de base = 60 ÷ vitesse propre. De tête, arrondissez-le.'
const GREATEST_DRIFT = 'Dérive maximale = vent × facteur de base'
const HEADING = 'Cap = route + dérive si le vent vient de droite, route − dérive s’il vient de gauche'
const FUEL = 'Essence = temps × consommation ÷ 60'

type DrawCalculation = (aircraft: Aircraft, draw: Draw) => Calculation

const BEFORE_DIVERTING: readonly DrawCalculation[] = [
  legTime,
  groundSpeed,
  groundSpeed,
  drift,
  drift,
  estimate,
  estimate,
  fuelLeft,
  fuelLeft,
]

export function navigationCalculations(aircraft: Aircraft, draw: Draw, shuffle: Shuffle): Calculation[] {
  return [...shuffle(BEFORE_DIVERTING), diversion].map((calculation) => calculation(aircraft, draw))
}

function legTime({ cruiseSpeed }: Aircraft, draw: Draw): Calculation {
  const distance = draw(DISTANCES)
  const minutes = flightMinutes(distance, cruiseSpeed)

  return {
    kind: 'leg-time',
    statement: `Votre branche fait ${distance} NM. Il n’y a pas de vent. Combien de temps dure-t-elle ?`,
    asked: [timeOf('Temps', minutes)],
    formulas: [BASE_FACTOR, 'Temps sans vent = distance × facteur de base'],
    method: [baseFactorOf(cruiseSpeed), `${distance} × ${decimal(baseFactor(cruiseSpeed))} ≈ ${round(minutes)} min`],
  }
}

function groundSpeed({ cruiseSpeed }: Aircraft, draw: Draw): Calculation {
  const distance = draw(DISTANCES)
  const wind = draw(WINDS)
  const headwind = draw([true, false])
  const speed = headwind ? cruiseSpeed - wind : cruiseSpeed + wind
  const minutes = flightMinutes(distance, speed)

  return {
    kind: 'ground-speed',
    statement: `Votre branche fait ${distance} NM, avec ${wind} kt de vent ${headwind ? 'de face' : 'arrière'}. Combien de temps dure-t-elle ?`,
    asked: [timeOf('Temps', minutes)],
    formulas: [
      'Vitesse sol = vitesse propre − vent de face, ou + vent arrière',
      'Temps = distance × 60 ÷ vitesse sol',
    ],
    method: [
      `Vitesse sol : ${cruiseSpeed} ${headwind ? '−' : '+'} ${wind} = ${speed} kt`,
      `${distance} × 60 ÷ ${speed} ≈ ${round(minutes)} min`,
    ],
  }
}

function drift({ cruiseSpeed }: Aircraft, draw: Draw): Calculation {
  const route = draw(ROUTES)
  const { angle, share } = draw(SHARE_OF_GREATEST_DRIFT)
  const wind = draw(WINDS)
  const fromTheRight = draw([true, false])
  const most = greatestDrift(wind, cruiseSpeed)
  const angleOfDrift = most * share

  return {
    kind: 'drift',
    statement: `Route vraie ${direction(route)}. Le vent vient du ${direction(windFrom(route, angle, fromTheRight))} pour ${wind} kt. Quelle est la dérive, et quel cap vrai prenez-vous ?`,
    asked: [
      { label: 'Dérive', unit: '°', expected: angleOfDrift, tolerance: DRIFT_TOLERANCE },
      headingOf(route, angleOfDrift, fromTheRight),
    ],
    formulas: [
      BASE_FACTOR,
      GREATEST_DRIFT,
      'Angle entre la route et le vent : à 30°, prenez la moitié de la dérive maximale ; à 45°, 0,7 ; à 60°, 0,9 ; à 90°, toute la dérive',
      HEADING,
    ],
    method: [
      baseFactorOf(cruiseSpeed),
      `Dérive maximale : ${wind} × ${decimal(baseFactor(cruiseSpeed))} ≈ ${tenth(most)}°`,
      `Le vent est à ${angle}° de la route : ${tenth(most)} × ${decimal(share)} ≈ ${round(angleOfDrift)}°`,
      headingMethod(route, angleOfDrift, fromTheRight),
    ],
  }
}

function estimate({ cruiseSpeed }: Aircraft, draw: Draw): Calculation {
  const flown = draw(FIRST_LEGS)
  const left = draw(DISTANCES)
  const planned = round(flightMinutes(flown, cruiseSpeed))
  const taken = draw(DELAYS.map((delay) => planned + delay).filter((minutes) => isPlausible(minutes / planned)))
  const minutes = (taken * left) / flown
  const gap = Math.abs(taken - planned)

  return {
    kind: 'estimate',
    statement: `Votre premier repère est à ${flown} NM, prévu au bout de ${planned} min. Vous y passez au bout de ${taken} min. Il reste ${left} NM sur la même route, avec le même vent. Dans combien de temps arrivez-vous ?`,
    asked: [timeOf('Temps restant', minutes)],
    formulas: ['Temps restant = temps mis × distance restante ÷ distance parcourue'],
    method: [
      `Vous avez ${gap} min ${taken > planned ? 'de retard' : 'd’avance'} : l’écart va continuer dans la même proportion.`,
      `${taken} × ${left} ÷ ${flown} ≈ ${round(minutes)} min`,
      'Ajoutez ce temps à l’heure de passage : c’est votre nouvelle estimée.',
    ],
  }
}

function fuelLeft({ consumption }: Aircraft, draw: Draw): Calculation {
  const minutes = draw(MINUTES_LEFT)
  const reserve = fuelFor(FINAL_RESERVE_MINUTES, consumption)
  const burnt = fuelFor(minutes, consumption)
  const onBoard = round(burnt + draw(RESERVES_LEFT) * reserve)
  const left = onBoard - round(burnt)

  return {
    kind: 'fuel',
    statement: `Il vous reste ${onBoard} L utilisables et ${minutes} min de vol. Combien d’essence aurez-vous à l’arrivée ? Combien en faut-il pour la réserve finale de jour, comptée à la consommation de croisière ?`,
    asked: [
      { label: 'Essence à l’arrivée', unit: 'L', expected: left, tolerance: toleranceFor(burnt) },
      { label: 'Réserve finale', unit: 'L', expected: reserve, tolerance: toleranceFor(reserve) },
    ],
    formulas: [FUEL, 'Essence à l’arrivée = essence à bord − essence du trajet', 'Réserve finale en VFR de jour = 30 min de vol'],
    method: [
      `Trajet : ${minutes} × ${consumption} ÷ 60 ≈ ${round(burnt)} L`,
      `À l’arrivée : ${onBoard} − ${round(burnt)} = ${left} L`,
      `Réserve : la moitié de ${consumption}, soit ${decimal(reserve)} L`,
      left < reserve
        ? 'Vous entameriez la réserve finale : posez-vous avant pour faire le plein.'
        : 'La réserve finale est préservée. Surveillez-la jusqu’à l’arrivée.',
    ],
  }
}

function diversion({ cruiseSpeed, consumption }: Aircraft, draw: Draw): Calculation {
  const distance = draw(DIVERSION_DISTANCES)
  const route = draw(ROUTES)
  const wind = draw(DIVERSION_WINDS)
  const fromTheRight = draw([true, false])
  const angleOfDrift = greatestDrift(wind, cruiseSpeed)
  const minutes = flightMinutes(distance, cruiseSpeed)
  const burnt = fuelFor(minutes, consumption)

  return {
    kind: 'diversion',
    statement: `Votre destination ferme. Le terrain de repli est à ${distance} NM, route vraie ${direction(route)}. Le vent vient du ${direction(windFrom(route, 90, fromTheRight))} pour ${wind} kt. Quel cap vrai, combien de temps et combien d’essence ?`,
    asked: [
      headingOf(route, angleOfDrift, fromTheRight),
      timeOf('Temps', minutes),
      { label: 'Essence', unit: 'L', expected: round(burnt), tolerance: Math.max(1, burnt * 0.15) },
    ],
    formulas: [BASE_FACTOR, GREATEST_DRIFT, HEADING, 'Temps = distance × facteur de base, car le vent est de travers', FUEL],
    method: [
      baseFactorOf(cruiseSpeed),
      `Le vent est plein travers. Dérive : ${wind} × ${decimal(baseFactor(cruiseSpeed))} ≈ ${round(angleOfDrift)}°`,
      headingMethod(route, angleOfDrift, fromTheRight),
      `Temps : ${distance} × ${decimal(baseFactor(cruiseSpeed))} ≈ ${round(minutes)} min`,
      `Essence : ${round(minutes)} × ${consumption} ÷ 60 ≈ ${round(burnt)} L. Vérifiez que la réserve finale reste intacte.`,
    ],
  }
}

function isPlausible(shareOfPlannedTime: number): boolean {
  return shareOfPlannedTime >= EARLIEST && shareOfPlannedTime <= LATEST
}

function timeOf(label: string, minutes: number): AskedValue {
  return { label, unit: 'min', expected: minutes, tolerance: toleranceFor(minutes) }
}

function toleranceFor(quantity: number): number {
  return Math.max(1, quantity * 0.1)
}

function headingOf(route: number, angleOfDrift: number, fromTheRight: boolean): AskedValue {
  return {
    label: 'Cap vrai',
    unit: '°',
    expected: correctedHeading(route, round(angleOfDrift), fromTheRight),
    tolerance: DRIFT_TOLERANCE,
  }
}

function correctedHeading(route: number, angleOfDrift: number, fromTheRight: boolean): number {
  return compassRose(fromTheRight ? route + angleOfDrift : route - angleOfDrift)
}

function windFrom(route: number, angle: number, fromTheRight: boolean): number {
  return compassRose(fromTheRight ? route + angle : route - angle)
}

function baseFactorOf(airspeed: number): string {
  return `Facteur de base : 60 ÷ ${airspeed} ≈ ${decimal(baseFactor(airspeed))}`
}

function headingMethod(route: number, angleOfDrift: number, fromTheRight: boolean): string {
  const correction = round(angleOfDrift)
  const heading = correctedHeading(route, correction, fromTheRight)

  return `Le vent vient de ${fromTheRight ? 'droite' : 'gauche'} : ${direction(route)} ${fromTheRight ? '+' : '−'} ${correction}° = ${direction(heading)}`
}

function direction(angle: number): string {
  return `${String(angle).padStart(3, '0')}°`
}

function round(quantity: number): number {
  return Math.round(quantity)
}

function tenth(quantity: number): string {
  return quantity.toLocaleString('fr-FR', { maximumFractionDigits: 1 })
}

function decimal(quantity: number): string {
  return quantity.toLocaleString('fr-FR', { maximumFractionDigits: 2 })
}
