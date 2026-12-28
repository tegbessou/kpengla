import type { Aircraft } from '../../domain/aircraft'
import type { Shuffle } from '../../domain/briefing'
import { flightMinutes } from '../../domain/navigation'
import type { Decision, NavigationPlan, NavigationStep } from '../../domain/navigationFlight'
import { phrase } from '../../domain/phrase'
import { drawConditions, type Draw, type RadioConditions, type Wind } from '../../domain/radioConditions'
import {
  driftCalculation,
  estimateCalculation,
  isWorthCorrecting,
  legTimeCalculation,
  proportionOf,
  timeAndFuelCalculation,
  type Checkpoint,
} from '../calculations/navigationCalculations'
import { fuelExerciseFor } from '../fuel/fuelExercise'
import { ratesOf } from '../fuel/fuelRates'
import {
  altitude,
  callsign,
  compassPoint,
  digits,
  frequency,
  item,
  letter,
  qnh,
  shortCallsign,
  wind,
} from '../radio/frenchRadio'

// Distances et routes calculées entre les points de l’AIP du 24 décembre 2026. Vinay est approché, SM est le point
// de compte rendu de Saint-Marcellin sur la carte VAC de Grenoble Alpes-Isère.
const WHOLE_ROUTE = 50
const VOREPPE_TO_VINAY_TRACK = 236
const VOREPPE_TO_SAINT_MARCELLIN = 16
const SAINT_MARCELLIN_TO_VALENCE = 20
const CHATUZANGE_TO_GRENOBLE_ALPES_ISERE = 23
const VALENCE_TO_GRENOBLE_ALPES_ISERE = 31
const CLIMB_AND_DESCENT_MINUTES = 8

// Vents en altitude, avec l’angle du rappel le plus proche pour la branche Voreppe-Vinay.
const WINDS_ALOFT = [
  { windDirection: 150, angle: 90, share: 1, fromTheRight: false },
  { windDirection: 180, angle: 60, share: 0.9, fromTheRight: false },
  { windDirection: 190, angle: 45, share: 0.7, fromTheRight: false },
  { windDirection: 280, angle: 45, share: 0.7, fromTheRight: true },
  { windDirection: 300, angle: 60, share: 0.9, fromTheRight: true },
  { windDirection: 330, angle: 90, share: 1, fromTheRight: true },
]
const WIND_SPEEDS_ALOFT = [15, 20]
const DELAYS_AT_SAINT_MARCELLIN = [2, 3]
const LATEST = 1.4
const SHORTEST_ALTERNATIVE_MINUTES = 15

const TOWER_AT_GRENOBLE = frequency('119.305')
const LYON_NORTH = frequency('135.530')
const LYON_SOUTH = frequency('135.200')
const VALENCE = frequency('120.105')

const NORTHERLY_ARRIVAL = { runway: '01', circuit: 'main droite', winds: [360, 10, 20, 350] }
const SOUTHERLY_ARRIVAL = { runway: '19', circuit: 'main gauche', winds: [180, 190, 200, 170] }

type Arrival = typeof NORTHERLY_ARRIVAL
type WindAloft = (typeof WINDS_ALOFT)[number] & { readonly wind: number }

const WARNING =
  'Ce trajet sert à s’entraîner, pas à préparer un vrai vol. La sortie de Grenoble se fixe avec votre instructeur : trajectoire dans la vallée, altitude au-dessus de la ville et de la zone P 14, lieu de la montée. L’exercice ne la décrit donc pas. Sur la carte du jour, regardez aussi la voltige à la verticale du Versoud, la zone R 220 A au nord de l’Isère, et les NOTAM.'

export function valenceNavigation(aircraft: Aircraft, draw: Draw, shuffle: Shuffle): NavigationPlan {
  const conditions = drawConditions(draw)
  const landmarkMissed = draw([true, false])
  const valenceClosed = draw([true, false, false])
  const aloft = draw(windsWorthCorrecting(aircraft))
  const arrival = aloft.fromTheRight ? NORTHERLY_ARRIVAL : SOUTHERLY_ARRIVAL

  return {
    title: 'Le Versoud → Valence',
    warning: WARNING,
    language: 'fr',
    steps: [
      ...preparation(aircraft, aloft, draw, shuffle),
      ...towardsVoreppe(conditions, shuffle),
      ...(landmarkMissed ? [missedLandmark(shuffle)] : []),
      ...downTheIsere(conditions, aircraft, draw),
      ...(landmarkMissed ? [] : [lowVisibility(shuffle)]),
      ...(valenceClosed ? toTheAlternate(conditions, aircraft, shuffle) : intoValence(conditions, arrival, draw, shuffle)),
    ],
  }
}

function windsWorthCorrecting({ cruiseSpeed }: Aircraft): WindAloft[] {
  const winds = WINDS_ALOFT.flatMap((aloft) => WIND_SPEEDS_ALOFT.map((speed) => ({ ...aloft, wind: speed })))

  return winds.filter(({ wind: speed, share }) => isWorthCorrecting(cruiseSpeed, speed, share))
}

function preparation(aircraft: Aircraft, aloft: WindAloft, draw: Draw, shuffle: Shuffle): NavigationStep[] {
  const { cruiseSpeed } = aircraft
  const rates = ratesOf(aircraft)
  const alternativeMinutes = nextFiveMinutes(flightMinutes(VALENCE_TO_GRENOBLE_ALPES_ISERE, cruiseSpeed))
  const legWithoutWind = nextFiveMinutes(flightMinutes(WHOLE_ROUTE, cruiseSpeed) + CLIMB_AND_DESCENT_MINUTES)

  return [
    {
      ...decision('p14', 'La sortie de Grenoble', shuffle, {
        situation:
          'Sur la carte, la zone P 14 barre la vallée entre le point SW et Voreppe. Elle est interdite du sol à 4 000 ft. Qu’en faites-vous dans votre préparation ?',
        right: 'Vous prévoyez d’être nettement au-dessus de 4 000 ft avant de vous en approcher',
        wrong: [
          'Vous prévoyez de la traverser à 3 000 ft, en prévenant la Tour',
          'Vous choisissez un dimanche, car elle est alors inactive',
          'Vous prévoyez de la contourner à 3 000 ft par le côté',
        ],
        lesson:
          'La P 14 est interdite jour et nuit, tous les jours, et la vallée est trop étroite pour la contourner plus bas. Une grande agglomération se survole en plus à 1 500 m du sol, une moyenne à 1 000 m : la largeur se lit sur la carte. Suivez la vallée et non la ligne droite, qui frôle le relief. Fixez trajectoire, altitude et lieu de montée avec votre instructeur.',
      }),
      phase: 'preparation',
    },
    {
      id: 'heading',
      phase: 'preparation',
      title: 'Cap de Voreppe à Vinay',
      type: 'calculation',
      calculation: driftCalculation(cruiseSpeed, { route: VOREPPE_TO_VINAY_TRACK, ...aloft }, 'De Voreppe à Vinay. '),
    },
    {
      id: 'whole-time',
      phase: 'preparation',
      title: 'Temps de vol',
      type: 'calculation',
      calculation: legTimeCalculation(
        cruiseSpeed,
        WHOLE_ROUTE,
        `Le trajet complet fait ${WHOLE_ROUTE} NM. Sans vent, et sans compter la montée, combien de temps dure-t-il ?`,
      ),
    },
    {
      id: 'fuel-plan',
      phase: 'preparation',
      title: 'Devis carburant',
      type: 'fuel',
      rates,
      exercise: fuelExerciseFor(
        {
          legWithoutWind,
          alternativeWithoutWind: Math.max(SHORTEST_ALTERNATIVE_MINUTES, alternativeMinutes),
          airfields: 1,
          pilot: 'supervised-solo',
        },
        rates,
        draw,
      ),
    },
  ]
}

function towardsVoreppe(conditions: RadioConditions, shuffle: Shuffle): NavigationStep[] {
  const { full, short, information, runway, blowing, setting, squawk } = termsOf(conditions)
  const southWest = compassPoint('SW')
  const valleyAltitude = altitude(3300)

  return [
    radio('Premier appel', {
      id: 'ground-first-call',
      situation: `Le carburant est complété si nécessaire. Au parking du Versoud, vous avez noté l’information ${information.written}. Vous appelez le Sol sur 121.655.`,
      reply: phrase`Le Versoud Sol, ${full}, bonjour, DR400 au parking, information ${information}, à destination de Valence, sortie point ${southWest}, demande roulage`,
      items: [
        item('station', 'Le Versoud Sol'),
        item('callsign', full.written),
        item('aircraft', 'DR400'),
        item('position', 'au parking'),
        item('information', `information ${information.written}`),
        item('intentions', 'à destination de Valence'),
        item('intentions', `sortie point ${southWest.written}`),
        item('intentions', 'demande roulage'),
      ],
      note: 'La destination change, la structure reste : station, indicatif, avion, position, information, intentions.',
    }),
    radio('Décollage', {
      id: 'take-off',
      situation: 'Vous êtes aligné, sur la fréquence de la Tour.',
      heard: phrase`${short}, ${blowing}, piste ${runway} autorisé décollage, rappelez point ${southWest}`,
      reply: phrase`Piste ${runway} autorisé décollage, je rappelle point ${southWest}, ${short}`,
      items: [
        item('runway', `piste ${runway.written}`),
        item('clearance', 'autorisé décollage'),
        item('report', `je rappelle point ${southWest.written}`),
        item('callsign', short.written),
      ],
      note: 'Notez votre heure de décollage : toutes vos estimées en dépendent.',
    }),
    radio('Passage avec Lyon', {
      id: 'to-lyon',
      situation: 'Vous avez rappelé le point SW et vous suivez la trajectoire fixée avec votre instructeur. La Tour vous transfère.',
      heard: phrase`${short}, contactez Lyon Information ${LYON_NORTH}, au revoir`,
      reply: phrase`Je contacte Lyon Information ${LYON_NORTH}, ${short}, au revoir`,
      items: [
        item('station', 'Lyon Information'),
        item('frequency', LYON_NORTH.written),
        item('callsign', short.written),
      ],
      note: 'Près des massifs, le contact n’est pas garanti. Sans réponse, revenez sur la fréquence précédente.',
    }),
    decision('below-lyon', 'L’espace contrôlé de Lyon', shuffle, {
      situation:
        'Vous venez de passer la P 14, plus haut que 4 500 ft. Dans 6 NM, à Voreppe, la TMA de Lyon, de classe C, commence à 4 500 ft. Un peu au nord, elle commence à 3 500 ft, et la CTR de Grenoble Alpes-Isère descend jusqu’au sol. Vous n’avez pas de clairance. Que faites-vous ?',
      right: 'Vous descendez dès maintenant sous la TMA, quitte à attendre avant elle',
      wrong: [
        'Vous gardez votre altitude, puisque la Tour vous a transféré à Lyon Information',
        'Vous montez au-dessus de 6 500 ft pour passer au-dessus de cette TMA',
        'Vous descendez à 3 300 ft et coupez par l’aérodrome de Grenoble Alpes-Isère',
      ],
      lesson:
        'Lyon Information vous renseigne, mais ne délivre pas de clairance. En classe C comme en classe D, il en faut une avant d’entrer, et la classe C continue au-dessus de 6 500 ft. La carte VAC du Versoud prévoit une attente possible avant la TMA de Lyon : l’endroit se voit avec votre instructeur. La hauteur de survol de la ville compte aussi pendant la descente. Ensuite, vers 3 300 ft le long de l’Isère, vous gardez une marge, au sud de la CTR.',
    }),
    radio('Premier appel à Lyon', {
      id: 'lyon-first-call',
      situation: `Dans la vallée, Lyon ne vous entendait pas : l’AIP prévient que le contact n’y est pas garanti. Vous rappelez depuis Voreppe, à ${valleyAltitude.written}, en route vers Valence.`,
      reply: phrase`Lyon Information, ${full}, bonjour, DR400, du Versoud à destination de Valence, travers Voreppe, ${valleyAltitude}, demande information de vol`,
      items: [
        item('station', 'Lyon Information'),
        item('callsign', full.written),
        item('aircraft', 'DR400'),
        item('intentions', 'du Versoud à destination de Valence'),
        item('position', 'travers Voreppe'),
        item('position', valleyAltitude.written),
        item('intentions', 'demande information de vol'),
      ],
      note: 'Lyon suit une grande région : donnez un lieu qu’il connaît, une ville plutôt qu’un point du Versoud.',
    }),
    radio('Transpondeur et calage', {
      id: 'squawk',
      situation: 'Lyon vous répond.',
      heard: phrase`${short}, Lyon Information, bonjour, transpondeur ${squawk}, ${setting}`,
      reply: phrase`Transpondeur ${squawk}, ${setting}, ${short}`,
      items: [
        item('squawk', `transpondeur ${squawk.written}`),
        item('qnh', setting.written),
        item('callsign', short.written),
      ],
      note: 'Le code et le calage se répètent toujours.',
    }),
  ]
}

function missedLandmark(shuffle: Shuffle): NavigationStep {
  return decision('missed-landmark', 'Un repère manque', shuffle, {
    situation:
      'Vinay devait apparaître il y a deux minutes. Vous ne le voyez pas. La visibilité est bonne, l’Isère est à votre gauche et le carburant est suffisant. Que faites-vous ?',
    right: 'Vous gardez le cap et cherchez le repère suivant, à l’heure prévue',
    wrong: [
      'Vous tournez en rond jusqu’à trouver Vinay',
      'Vous changez de cap vers la première ville qui ressemble à Vinay',
      'Vous remettez votre chronomètre à zéro',
    ],
    lesson:
      'Quitter le cap et le temps détruit l’estime. Une grande ligne du paysage, ici l’Isère, confirme que vous êtes sur la bonne route. Si le doute dure, demandez votre position à Lyon.',
  })
}

function downTheIsere(conditions: RadioConditions, { cruiseSpeed }: Aircraft, draw: Draw): NavigationStep[] {
  const { short } = termsOf(conditions)
  const checkpoint = draw(checkpointsAtSaintMarcellin(cruiseSpeed))

  return [
    {
      id: 'estimate',
      phase: 'flight',
      title: 'Estimée à Saint-Marcellin',
      type: 'calculation',
      calculation: estimateCalculation(
        checkpoint,
        `Le vent vous freine plus que prévu. Vous passez le point SM, à Saint-Marcellin, à ${checkpoint.flown} NM de Voreppe. Vous aviez prévu ${checkpoint.planned} min, vous en avez mis ${checkpoint.taken}. Il reste ${checkpoint.left} NM jusqu’à Valence, avec le même vent et le même régime. Dans combien de temps arrivez-vous ?`,
      ),
    },
    radio('Changement de fréquence', {
      id: 'lyon-south',
      situation: 'Vous changez de secteur en gardant la même station.',
      heard: phrase`${short}, contactez Lyon Information ${LYON_SOUTH}`,
      reply: phrase`Je contacte Lyon Information ${LYON_SOUTH}, ${short}`,
      items: [
        item('station', 'Lyon Information'),
        item('frequency', LYON_SOUTH.written),
        item('callsign', short.written),
      ],
      note: 'Le service de Lyon change de fréquence près de Saint-Marcellin. Préparez la suivante avant d’en avoir besoin.',
    }),
  ]
}

function lowVisibility(shuffle: Shuffle): NavigationStep {
  return decision('low-visibility', 'La visibilité baisse', shuffle, {
    situation:
      'Après Saint-Marcellin, une averse barre la vallée devant vous. Le plafond descend et la visibilité baisse nettement. Derrière vous, le ciel est dégagé. Que faites-vous ?',
    right: 'Vous faites demi-tour vers la zone dégagée, puis vous prévenez Lyon',
    wrong: [
      'Vous continuez, puisque Valence est toute proche',
      'Vous descendez pour garder le sol en vue, sous les nuages',
      'Vous montez dans la couche et demandez un guidage',
    ],
    lesson:
      'Le demi-tour se décide tôt, tant que vous voyez bien le sol et l’horizon. Dans une vallée, il faut aussi garder la place de virer. Dans cet exercice, l’averse passe et vous reprenez ensuite votre route.',
  })
}

function intoValence(conditions: RadioConditions, inService: Arrival, draw: Draw, shuffle: Shuffle): NavigationStep[] {
  const { full, short, setting } = termsOf(conditions)
  const runway = digits(inService.runway)
  const surfaceWind: Wind = { direction: draw(inService.winds), speed: draw([5, 8, 10]) }
  const blowing = wind(surfaceWind)
  const circuit = { written: inService.circuit, spoken: inService.circuit }
  const northEast = compassPoint('NE')
  const arrivalAltitude = altitude(2500)

  return [
    radio('Quitter Lyon', {
      id: 'to-valence',
      situation: 'Vous avez annoncé à Lyon que vous approchez du péage de Chatuzange, le point NE de Valence.',
      heard: phrase`${short}, transpondeur ${digits('7000')}, contactez Valence Information ${VALENCE}, au revoir`,
      reply: phrase`Transpondeur ${digits('7000')}, je contacte Valence Information ${VALENCE}, ${short}, au revoir`,
      items: [
        item('squawk', 'transpondeur 7000'),
        item('station', 'Valence Information'),
        item('frequency', VALENCE.written),
        item('callsign', short.written),
      ],
      note: 'Le code, puis la fréquence.',
    }),
    radio('Premier appel à Valence', {
      id: 'valence-first-call',
      situation: `Nous sommes un mardi, l’AFIS de Valence est ouvert. Vous approchez du point NE à ${arrivalAltitude.written}. La zone à radio obligatoire (RMZ) de Valence monte jusqu’à 2 500 ft.`,
      reply: phrase`Valence Information, ${full}, bonjour, DR400, en provenance du Versoud, proche du point ${northEast}, ${arrivalAltitude}, pour atterrissage`,
      items: [
        item('station', 'Valence Information'),
        item('callsign', full.written),
        item('aircraft', 'DR400'),
        item('intentions', 'en provenance du Versoud'),
        item('position', `proche du point ${northEast.written}`),
        item('position', arrivalAltitude.written),
        item('intentions', 'pour atterrissage'),
      ],
      note: 'L’appel se fait avant d’entrer dans la RMZ. Quand l’AFIS est fermé, vous parlez en auto-information sur la même fréquence, et l’accès au terrain se demande à l’avance.',
    }),
    radio('Paramètres de Valence', {
      id: 'valence-parameters',
      situation: 'L’agent AFIS vous répond.',
      heard: phrase`${short}, Valence Information, bonjour, circuit ${circuit} piste ${runway}, ${blowing}, ${setting}, pas de trafic connu, rappelez vent arrière`,
      reply: phrase`Circuit ${circuit} piste ${runway}, ${setting}, je rappelle vent arrière, ${short}`,
      items: [
        item('instruction', `circuit ${circuit.written}`),
        item('runway', `piste ${runway.written}`),
        item('qnh', setting.written),
        item('report', 'je rappelle vent arrière'),
        item('callsign', short.written),
      ],
      note: `Le circuit se fait à l’est de la piste, à 1 500 ft. La vent arrière passe à l’est des Bérards.`,
    }),
    radio('En finale', {
      id: 'valence-final',
      situation: `Vous avez fait votre vent arrière. Vous êtes maintenant en finale piste ${runway.written}.`,
      reply: phrase`${short}, finale piste ${runway}`,
      items: [
        item('callsign', short.written),
        item('position', 'finale'),
        item('runway', `piste ${runway.written}`),
      ],
      note: 'Court et au bon moment : l’autre trafic doit savoir où vous regarder.',
    }),
    decision('afis-landing', 'Atterrir avec un AFIS', shuffle, {
      situation: `Valence Information répond : « ${short.written}, pas de trafic connu piste ${runway.written}, ${blowing.written} ». Que faites-vous ?`,
      right: 'Vous vérifiez que la piste est libre, puis vous décidez d’atterrir',
      wrong: [
        'Vous attendez le mot « autorisé » avant d’atterrir',
        'Vous remettez les gaz, faute de clairance',
        'Vous atterrissez, puisque « pas de trafic connu » vaut autorisation',
      ],
      lesson:
        'Un agent AFIS informe, il ne délivre pas de clairance. « Pas de trafic connu » ne garantit pas que la piste est libre : c’est à vous de le voir et de décider. Dans le doute, remettez les gaz.',
    }),
  ]
}

function toTheAlternate(conditions: RadioConditions, aircraft: Aircraft, shuffle: Shuffle): NavigationStep[] {
  const { full } = termsOf(conditions)
  const lakePoint = compassPoint('S')
  const arrivalAltitude = altitude(3000)

  return [
    decision('valence-closed', 'Valence ferme', shuffle, {
      situation:
        'Vous approchez du péage de Chatuzange. Lyon vous annonce que la piste de Valence est fermée, à cause d’un avion immobilisé, sans heure de réouverture. Votre terrain de repli est Grenoble Alpes-Isère. Que faites-vous ?',
      right: 'Vous prenez un cap approché vers le repli, vous calculez, puis vous prévenez Lyon',
      wrong: [
        'Vous attendez en vol que la piste rouvre, aussi longtemps qu’il le faut',
        'Vous gardez votre route et vous aviserez à la verticale de Valence',
        'Vous finissez tous vos calculs avant de quitter votre route',
      ],
      lesson:
        'Vous aviez prévu ce repli dans votre devis : c’est le moment de l’utiliser. Pilotez d’abord, prenez un cap approché, calculez ensuite, puis parlez. En allant vers Grenoble Alpes-Isère, restez à l’est de la zone R 220 A, à contourner quand elle est active.',
    }),
    {
      id: 'diversion',
      phase: 'flight',
      title: 'Calcul du déroutement',
      type: 'calculation',
      calculation: timeAndFuelCalculation(
        aircraft,
        CHATUZANGE_TO_GRENOBLE_ALPES_ISERE,
        `Depuis Chatuzange, Grenoble Alpes-Isère est à ${CHATUZANGE_TO_GRENOBLE_ALPES_ISERE} NM. Sans tenir compte du vent, combien de temps et combien d’essence ?`,
      ),
    },
    radio('Appel à Grenoble', {
      id: 'grenoble-first-call',
      situation: `Vous avez quitté Lyon et écouté l’ATIS de Grenoble Alpes-Isère : information Delta. Vous appelez la Tour sur ${TOWER_AT_GRENOBLE.written}, à ${arrivalAltitude.written}, avant le point S, le lac au sud de Roybon.`,
      reply: phrase`Grenoble Tour, ${full}, bonjour, DR400, en déroutement de Valence, proche du point ${lakePoint}, ${arrivalAltitude}, information ${letter('D')}, pour atterrissage`,
      items: [
        item('station', 'Grenoble Tour'),
        item('callsign', full.written),
        item('aircraft', 'DR400'),
        item('intentions', 'en déroutement de Valence'),
        item('position', `proche du point ${lakePoint.written}`),
        item('position', arrivalAltitude.written),
        item('information', 'information Delta'),
        item('intentions', 'pour atterrissage'),
      ],
      note: 'La CTR est de classe D. Sans clairance, vous attendez dehors, même si la Tour vous a répondu. En hiver, ce terrain demande aussi de réserver le parking.',
    }),
  ]
}

function checkpointsAtSaintMarcellin(cruiseSpeed: number): Checkpoint[] {
  const flown = VOREPPE_TO_SAINT_MARCELLIN
  const left = SAINT_MARCELLIN_TO_VALENCE
  const planned = Math.round(flightMinutes(flown, cruiseSpeed))
  const checkpoints = DELAYS_AT_SAINT_MARCELLIN.map((delay) => ({ flown, left, planned, taken: planned + delay }))

  return checkpoints.filter(({ taken }) => {
    const share = taken / planned
    const correction = Math.abs(proportionOf(taken, left, flown) - proportionOf(planned, left, flown))

    return share <= LATEST && correction > 1
  })
}

function radio(title: string, exchange: Omit<Extract<NavigationStep, { type: 'radio' }>['exchange'], 'writtenDown'>): NavigationStep {
  return { id: exchange.id, phase: 'flight', title, type: 'radio', exchange }
}

interface DecisionWording extends Pick<Decision, 'situation' | 'lesson'> {
  readonly right: string
  readonly wrong: readonly string[]
}

function decision(id: string, title: string, shuffle: Shuffle, { situation, right, wrong, lesson }: DecisionWording): NavigationStep {
  const options = shuffle([{ text: right, right: true }, ...wrong.map((text) => ({ text, right: false }))])

  return { id, phase: 'flight', title, type: 'decision', decision: { situation, options, lesson } }
}

function termsOf(conditions: RadioConditions) {
  return {
    full: callsign(conditions.registration),
    short: shortCallsign(conditions.registration),
    information: letter(conditions.information),
    runway: digits(conditions.runway),
    blowing: wind(conditions.wind),
    setting: qnh(conditions.qnh),
    squawk: digits(conditions.squawk),
  }
}

function nextFiveMinutes(minutes: number): number {
  return Math.ceil(minutes / 5) * 5
}
