import type { Aircraft } from '../../domain/aircraft'
import type { Shuffle } from '../../domain/briefing'
import type { AskedValue, Calculation } from '../../domain/calculation'
import { baseFactor, compassRose, flightMinutes, fuelFor } from '../../domain/navigation'
import type { Draw } from '../../domain/radioConditions'

const DISTANCES = [10, 15, 20, 25, 30, 35, 40, 45, 50]
const WINDY_DISTANCES = [25, 30, 35, 40, 45, 50, 60, 70, 80]
const DIVERSION_DISTANCES = [10, 15, 20, 25, 30, 35, 40]
const FIRST_LEGS = [15, 20, 25]
const ROUTES = Array.from({ length: 72 }, (_, index) => (index + 1) * 5)
const WINDS_AHEAD_OR_BEHIND = [15, 20, 25, 30]
const WINDS = [10, 15, 20, 25]
const DIVERSION_WINDS = [10, 15, 20]
const MINUTES_LEFT = [30, 40, 45, 50, 60, 75]
const RESERVES_LEFT = [0.5, 1.6, 2.2]
const DELAYS = [-3, -2, -1, 1, 2, 3, 4]
const EARLIEST = 0.7
const LATEST = 1.35
const FINAL_RESERVE_MINUTES = 30
const DRIFT_MARGIN = 2
const ESTIMATE_MARGIN = 1
const A_GLASS_OF_FUEL = 0.2

const SHARE_OF_GREATEST_DRIFT = [
  { angle: 30, share: 0.5 },
  { angle: 45, share: 0.7 },
  { angle: 60, share: 0.9 },
  { angle: 90, share: 1 },
]

const BASE_FACTOR = 'Facteur de base = 60 ÷ vitesse propre. De tête, arrondissez à 0,05 près, vers le haut pour l’essence.'
const GREATEST_DRIFT = 'Dérive maximale = vent × facteur de base'
const HEADING = 'Cap = route + dérive si le vent vient de droite, route − dérive s’il vient de gauche'
const FUEL = 'Essence = temps × consommation ÷ 60, arrondie au litre supérieur'
const RESERVE_ON_TOP = 'Vérifiez que la réserve finale reste intacte en plus.'
const TO_THE_COMPASS = 'Avant d’afficher ce cap, corrigez-le de la déclinaison, puis de la déviation du compas.'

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

  return legTimeCalculation(
    cruiseSpeed,
    distance,
    `Votre branche fait ${distance} NM. Il n’y a pas de vent. Combien de temps dure-t-elle ?`,
  )
}

export function legTimeCalculation(cruiseSpeed: number, distance: number, statement: string): Calculation {
  const factor = shownBaseFactor(cruiseSpeed)
  const minutes = Math.round(distance * factor)

  return {
    kind: 'leg-time',
    statement,
    asked: [{ label: 'Temps', unit: 'min', expected: minutes, ...within(Math.max(1, minutes * 0.1)) }],
    formulas: [BASE_FACTOR, 'Temps sans vent = distance × facteur de base'],
    method: [baseFactorOf(cruiseSpeed), `${distance} × ${figures(factor)} ≈ ${minutes} min`],
  }
}

function groundSpeed({ cruiseSpeed }: Aircraft, draw: Draw): Calculation {
  const headwind = draw([true, false])
  const { distance, wind } = draw(legsWhereWindMatters(cruiseSpeed, headwind))
  const speed = headwind ? cruiseSpeed - wind : cruiseSpeed + wind
  const minutes = Math.round(flightMinutes(distance, speed))

  return {
    kind: 'ground-speed',
    statement: `Votre branche fait ${distance} NM, avec ${wind} kt de vent ${headwind ? 'de face' : 'arrière'}. Combien de temps dure-t-elle ?`,
    asked: [{ label: 'Temps', unit: 'min', expected: minutes, ...within(windyMargin(minutes)) }],
    formulas: [
      'Vitesse sol = vitesse propre − vent de face, ou + vent arrière',
      'Temps = distance × 60 ÷ vitesse sol',
    ],
    method: [
      `Vitesse sol : ${figures(cruiseSpeed)} ${headwind ? '−' : '+'} ${wind} = ${figures(speed)} kt`,
      `${distance} × 60 ÷ ${figures(speed)} ≈ ${minutes} min`,
    ],
  }
}

function legsWhereWindMatters(cruiseSpeed: number, headwind: boolean): { distance: number; wind: number }[] {
  const legs = WINDY_DISTANCES.flatMap((distance) => WINDS_AHEAD_OR_BEHIND.map((wind) => ({ distance, wind })))

  return legs.filter(({ distance, wind }) => {
    const change = headwind ? -wind : wind
    const minutes = Math.round(flightMinutes(distance, cruiseSpeed + change))
    const windForgotten = Math.round(flightMinutes(distance, cruiseSpeed))

    return Math.abs(minutes - windForgotten) > windyMargin(minutes)
  })
}

function windyMargin(minutes: number): number {
  return Math.max(1, minutes * 0.05)
}

function drift({ cruiseSpeed }: Aircraft, draw: Draw): Calculation {
  const route = draw(ROUTES)
  const { angle, share, wind } = draw(windsWorthCorrecting(cruiseSpeed))
  const fromTheRight = draw([true, false])
  const windDirection = windFrom(route, angle, fromTheRight)

  return driftCalculation(cruiseSpeed, { route, windDirection, wind, angle, share, fromTheRight })
}

export interface WindOnRoute {
  readonly route: number
  readonly windDirection: number
  readonly wind: number
  readonly angle: number
  readonly share: number
  readonly fromTheRight: boolean
}

export function driftCalculation(cruiseSpeed: number, windOnRoute: WindOnRoute, place = ''): Calculation {
  const { route, windDirection, wind, angle, share, fromTheRight } = windOnRoute
  const factor = shownBaseFactor(cruiseSpeed)
  const { most, angleOfDrift } = driftOf(cruiseSpeed, wind, share)

  return {
    kind: 'drift',
    statement: `${place}Route vraie ${direction(route)}. Le vent vient du ${direction(windDirection)} vrai pour ${wind} kt. Quelle est la dérive, et quel cap vrai prenez-vous ?`,
    asked: [
      { label: 'Dérive', unit: '°', expected: angleOfDrift, ...within(DRIFT_MARGIN) },
      headingOf(route, angleOfDrift, fromTheRight),
    ],
    formulas: [
      BASE_FACTOR,
      GREATEST_DRIFT,
      'Angle entre la route et le vent : à 30°, prenez la moitié de la dérive maximale ; à 45°, 0,7 ; à 60°, 0,9 ; à 90°, toute la dérive. Vent de l’arrière : comptez l’angle depuis l’opposé de la route.',
      HEADING,
    ],
    method: [
      baseFactorOf(cruiseSpeed),
      `Dérive maximale : ${wind} × ${figures(factor)} ≈ ${figures(most)}°`,
      `${angleMethod(windOnRoute)} : ${figures(most)} × ${figures(share)} ≈ ${angleOfDrift}°`,
      headingMethod(route, angleOfDrift, fromTheRight),
      TO_THE_COMPASS,
    ],
  }
}

function angleMethod({ route, windDirection, angle }: WindOnRoute): string {
  const turn = Math.abs(windDirection - route)
  const exactAngle = Math.min(turn, 360 - turn)

  return `Le vent est à ${exactAngle}° de la route${exactAngle === angle ? '' : `, soit environ ${angle}°`}`
}

export function driftOf(cruiseSpeed: number, wind: number, share: number): { most: number; angleOfDrift: number } {
  const most = roundTo(0.1, wind * shownBaseFactor(cruiseSpeed))

  return { most, angleOfDrift: Math.round(roundTo(0.01, most * share)) }
}

function windsWorthCorrecting(cruiseSpeed: number) {
  return SHARE_OF_GREATEST_DRIFT.flatMap(({ angle, share }) => WINDS.map((wind) => ({ angle, share, wind }))).filter(
    ({ wind, share }) => isWorthCorrecting(cruiseSpeed, wind, share),
  )
}

export function isWorthCorrecting(cruiseSpeed: number, wind: number, share: number): boolean {
  return driftOf(cruiseSpeed, wind, share).angleOfDrift > DRIFT_MARGIN
}

function estimate({ cruiseSpeed }: Aircraft, draw: Draw): Calculation {
  const checkpoint = draw(checkpointsWhereDelayGrows(cruiseSpeed))
  const { flown, left, planned, taken } = checkpoint

  return estimateCalculation(
    checkpoint,
    `En croisière, un repère est à ${flown} NM du précédent, prévu en ${planned} min. Vous mettez ${taken} min. Il reste ${left} NM sur la même route, avec le même vent et le même régime. Dans combien de temps arrivez-vous ?`,
  )
}

export interface Checkpoint {
  readonly flown: number
  readonly left: number
  readonly planned: number
  readonly taken: number
}

export function estimateCalculation({ flown, left, planned, taken }: Checkpoint, statement: string): Calculation {
  const minutes = proportionOf(taken, left, flown)
  const gap = Math.abs(taken - planned)

  return {
    kind: 'estimate',
    statement,
    asked: [{ label: 'Temps restant', unit: 'min', expected: minutes, ...within(ESTIMATE_MARGIN) }],
    formulas: ['Temps restant = temps mis × distance restante ÷ distance parcourue'],
    method: [
      `Vous avez ${gap} min ${taken > planned ? 'de retard' : 'd’avance'} : l’écart va continuer dans la même proportion.`,
      `${taken} × ${left} ÷ ${flown} ≈ ${minutes} min`,
      'Ajoutez ce temps à l’heure de passage : c’est votre nouvelle estimée. Vérifiez-la au repère suivant, et ne comptez pas sur une avance pour l’essence.',
    ],
  }
}

function checkpointsWhereDelayGrows(cruiseSpeed: number) {
  const checkpoints = FIRST_LEGS.flatMap((flown) => {
    const planned = Math.round(flightMinutes(flown, cruiseSpeed))

    return DISTANCES.flatMap((left) => DELAYS.map((delay) => ({ flown, left, planned, taken: planned + delay })))
  })

  return checkpoints.filter(({ flown, left, planned, taken }) => {
    const share = taken / planned
    const minutes = proportionOf(taken, left, flown)
    const plannedLeft = Math.round(flightMinutes(left, cruiseSpeed))
    const stretched = proportionOf(plannedLeft, taken, planned)
    const uncorrected = [proportionOf(planned, left, flown), plannedLeft]
    const mistakes = uncorrected.flatMap((time) => [time, time + taken - planned])

    return (
      share >= EARLIEST &&
      share <= LATEST &&
      Math.abs(minutes - stretched) <= ESTIMATE_MARGIN &&
      mistakes.every((mistake) => Math.abs(minutes - mistake) > ESTIMATE_MARGIN)
    )
  })
}

export function proportionOf(taken: number, left: number, flown: number): number {
  return Math.round((taken * left) / flown)
}

function fuelLeft({ consumption }: Aircraft, draw: Draw): Calculation {
  const minutes = draw(MINUTES_LEFT)
  const heldReserve = fuelFor(FINAL_RESERVE_MINUTES, consumption)
  const reserve = roundUp(heldReserve)
  const burnt = roundUp(fuelFor(minutes, consumption))
  const onBoard = burnt + roundUp(draw(RESERVES_LEFT) * reserve)
  const left = onBoard - burnt

  return {
    kind: 'fuel',
    statement: `Il vous reste ${onBoard} L utilisables, et ${minutes} min de vol jusqu’à l’arrivée. Combien d’essence aurez-vous en arrivant ? Combien en faut-il pour la réserve finale de jour, comptée à la consommation de croisière ?`,
    asked: [
      { label: 'Essence à l’arrivée', unit: 'L', expected: left, below: Math.max(2, burnt * 0.1), above: 1 },
      { label: 'Réserve finale', unit: 'L', expected: reserve, below: reserve - heldReserve, above: 2 },
    ],
    formulas: [
      FUEL,
      'Essence à l’arrivée = essence à bord − essence du trajet',
      'Réserve finale en VFR de jour, vers un autre aérodrome = au moins 30 min de vol',
    ],
    method: [
      `Trajet : ${minutes} × ${figures(consumption)} ÷ 60 ${litres(fuelFor(minutes, consumption))}`,
      `À l’arrivée : ${onBoard} − ${burnt} = ${left} L`,
      `Réserve : ${figures(consumption)} ÷ 2 ${litres(heldReserve)}`,
      left < reserve
        ? 'Vous entameriez la réserve finale : posez-vous avant pour faire le plein.'
        : 'La réserve finale est préservée. Surveillez-la jusqu’à l’arrivée.',
    ],
  }
}

function diversion(aircraft: Aircraft, draw: Draw): Calculation {
  const distance = draw(DIVERSION_DISTANCES)
  const route = draw(ROUTES)
  const wind = draw(DIVERSION_WINDS)
  const fromTheRight = draw([true, false])
  const factor = safeBaseFactor(aircraft.cruiseSpeed)
  const angleOfDrift = Math.round(roundTo(0.01, wind * factor))
  const [time, fuel] = safeTimeAndFuel(aircraft, distance)

  return {
    kind: 'diversion',
    statement: `Votre destination ferme. Le terrain de repli est à ${distance} NM, route vraie ${direction(route)}. Le vent vient du ${direction(windFrom(route, 90, fromTheRight))} vrai pour ${wind} kt. Quel cap vrai, combien de temps et combien d’essence ?`,
    asked: [headingOf(route, angleOfDrift, fromTheRight), time.asked, fuel.asked],
    formulas: [
      BASE_FACTOR,
      GREATEST_DRIFT,
      HEADING,
      'Temps = distance × facteur de base, car le vent est de travers. Arrondissez à la minute supérieure.',
      FUEL,
    ],
    method: [
      safeBaseFactorOf(aircraft.cruiseSpeed),
      `Le vent est plein travers. Dérive : ${wind} × ${figures(factor)} ≈ ${angleOfDrift}°`,
      headingMethod(route, angleOfDrift, fromTheRight),
      TO_THE_COMPASS,
      time.method,
      fuel.method,
      RESERVE_ON_TOP,
    ],
  }
}

export function timeAndFuelCalculation(aircraft: Aircraft, distance: number, statement: string): Calculation {
  const [time, fuel] = safeTimeAndFuel(aircraft, distance)

  return {
    kind: 'diversion',
    statement,
    asked: [time.asked, fuel.asked],
    formulas: [BASE_FACTOR, 'Temps = distance × facteur de base. Arrondissez à la minute supérieure.', FUEL],
    method: [safeBaseFactorOf(aircraft.cruiseSpeed), time.method, fuel.method, RESERVE_ON_TOP],
  }
}

interface AskedWithMethod {
  readonly asked: AskedValue
  readonly method: string
}

function safeTimeAndFuel({ cruiseSpeed, consumption }: Aircraft, distance: number): [AskedWithMethod, AskedWithMethod] {
  const factor = safeBaseFactor(cruiseSpeed)
  const minutes = roundUp(distance * factor)
  const litresNeeded = roundUp(fuelFor(minutes, consumption))
  const reallyBurnt = fuelFor(flightMinutes(distance, cruiseSpeed), consumption)

  return [
    {
      asked: { label: 'Temps', unit: 'min', expected: minutes, below: Math.max(1, minutes * 0.1), above: Math.max(2, minutes * 0.1) },
      method: `Temps : ${distance} × ${figures(factor)} ${roundedUp(distance * factor, 'min', 'à la minute supérieure')}`,
    },
    {
      asked: {
        label: 'Essence',
        unit: 'L',
        expected: litresNeeded,
        below: litresNeeded - reallyBurnt + A_GLASS_OF_FUEL,
        above: Math.max(2, litresNeeded * 0.2),
      },
      method: `Essence : ${minutes} × ${figures(consumption)} ÷ 60 ${litres(fuelFor(minutes, consumption))}`,
    },
  ]
}

function safeBaseFactor(airspeed: number): number {
  return roundUp(baseFactor(airspeed) * 100) / 100
}

function safeBaseFactorOf(airspeed: number): string {
  return `Facteur de base : 60 ÷ ${figures(airspeed)} ≈ ${figures(safeBaseFactor(airspeed))}, arrondi vers le haut`
}

function within(margin: number): Pick<AskedValue, 'below' | 'above'> {
  return { below: margin, above: margin }
}

function headingOf(route: number, angleOfDrift: number, fromTheRight: boolean): AskedValue {
  return {
    label: 'Cap vrai',
    unit: '°',
    expected: correctedHeading(route, angleOfDrift, fromTheRight),
    ...within(DRIFT_MARGIN),
  }
}

function correctedHeading(route: number, angleOfDrift: number, fromTheRight: boolean): number {
  return compassRose(fromTheRight ? route + angleOfDrift : route - angleOfDrift)
}

function windFrom(route: number, angle: number, fromTheRight: boolean): number {
  return compassRose(fromTheRight ? route + angle : route - angle)
}

function shownBaseFactor(airspeed: number): number {
  return roundTo(0.01, baseFactor(airspeed))
}

function baseFactorOf(airspeed: number): string {
  return `Facteur de base : 60 ÷ ${figures(airspeed)} ≈ ${figures(shownBaseFactor(airspeed))}`
}

function headingMethod(route: number, angleOfDrift: number, fromTheRight: boolean): string {
  const heading = correctedHeading(route, angleOfDrift, fromTheRight)

  return `Le vent vient de ${fromTheRight ? 'droite' : 'gauche'} : ${direction(route)} ${fromTheRight ? '+' : '−'} ${angleOfDrift}° = ${direction(heading)}`
}

function litres(exact: number): string {
  return roundedUp(exact, 'L', 'au litre supérieur')
}

function roundedUp(exact: number, unit: string, how: string): string {
  const rounded = roundUp(exact)
  const isWhole = Math.abs(rounded - exact) < 1e-6

  return isWhole ? `= ${rounded} ${unit}` : `≈ ${rounded} ${unit}, en arrondissant ${how}`
}

function direction(angle: number): string {
  return `${String(angle).padStart(3, '0')}°`
}

// Les décimaux du calcul flottant ne doivent pas faire basculer un arrondi.
function roundUp(quantity: number): number {
  return Math.ceil(quantity - 1e-9)
}

function roundTo(step: number, quantity: number): number {
  return Number((Math.round(quantity / step) * step).toFixed(2))
}

function figures(quantity: number): string {
  return quantity.toLocaleString('fr-FR', { maximumFractionDigits: 2 })
}
