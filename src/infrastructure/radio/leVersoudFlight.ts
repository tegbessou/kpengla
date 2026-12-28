import { phrase, type Term } from '../../domain/phrase'
import type { ArrivalEvent, RadioConditions, Runway } from '../../domain/radioConditions'
import type { RadioExchange, RadioScenario } from '../../domain/radioFlight'
import {
  altitude,
  callsign,
  compassPoint,
  cruiseLevel,
  digits,
  frequency,
  holdingPoint,
  item,
  letter,
  qnh,
  shortCallsign,
  wind,
} from './frenchRadio'

const GROUND = frequency('121.655')
const TOWER = frequency('121.000')
const LYON_INFORMATION = frequency('135.530')
const ALTITUDE_LEAVING_THE_ZONE = altitude(2500)

const DEPARTURE_END: Readonly<Record<Runway, Term>> = { '04': holdingPoint('E1'), '22': holdingPoint('E5') }
const POINT_AHEAD: Readonly<Record<Runway, Term>> = { '04': compassPoint('NE'), '22': compassPoint('SW') }
const CIRCUIT: Readonly<Record<Runway, Term>> = { '04': plain('main gauche'), '22': plain('main droite') }

const DEPARTURE_PATH: Readonly<Record<Runway, string>> = {
  '04': 'La procédure antibruit publiée : en bout de piste, montez au 036° jusqu’aux silos jaunes, au passage de l’Isère, puis revenez au 042°.',
  '22': 'La procédure antibruit publiée : montez au 242° jusqu’à la route, puis suivez le 222°.',
}

const BEFORE_LANDING: Readonly<Record<ArrivalEvent, string>> = {
  none: 'Vous venez de rappeler finale.',
  'extended-downwind': 'Vous avez tourné en base, puis rappelé finale.',
  'go-around': 'Vous avez refait le circuit, rappelé vent arrière, puis finale.',
}

export function leVersoudFlight(conditions: RadioConditions): RadioScenario {
  return {
    language: 'fr',
    exchanges: [...departure(conditions), ...withLyonInformation(conditions), ...arrival(conditions)],
  }
}

function departure(conditions: RadioConditions): RadioExchange[] {
  const { full, short, runway, holding, point, setting, blowing, information } = termsOf(conditions)

  return [
    {
      id: 'atis',
      situation: 'Au parking du Versoud, moteur en route. Vous écoutez l’ATIS avant d’appeler. Notez ce qui vous servira.',
      heard: phrase`Le Versoud, information ${information}. Piste ${runway} en service, ${blowing}, visibilité supérieure à dix kilomètres, ${setting}. Informez Le Versoud dès le premier contact que vous avez reçu l’information ${information}.`,
      reply: phrase`Information ${information}, piste ${runway}, ${blowing}, ${setting}`,
      items: [
        item('information', `Information ${information.written}`),
        item('runway', `piste ${runway.written}`),
        item('wind', blowing.written),
        item('qnh', setting.written),
      ],
      note: 'Rien à répondre à l’ATIS : on le note. Sa lettre se donne au premier appel. Un ATIS réel donne aussi l’heure, les nuages, la température et le point de rosée.',
      writtenDown: true,
    },
    {
      id: 'ground-first-call',
      situation: `Vous appelez le Sol sur ${GROUND.written} pour un vol local, avec une sortie par le point ${point.written}.`,
      reply: phrase`Le Versoud Sol, ${full}, bonjour, DR400 au parking, information ${information}, pour un vol local, sortie point ${point}, demande roulage`,
      items: [
        item('station', 'Le Versoud Sol'),
        item('callsign', full.written),
        item('aircraft', 'DR400'),
        item('position', 'au parking'),
        item('information', `information ${information.written}`),
        item('intentions', `vol local, sortie point ${point.written}`),
        item('intentions', 'demande roulage'),
      ],
      note: 'Premier contact : la station appelée d’abord, puis votre indicatif complet. Vous l’abrégez seulement quand le contrôleur l’a fait.',
    },
    {
      id: 'taxi',
      situation: 'Le Sol vous répond.',
      heard: phrase`${short}, Le Versoud Sol, bonjour, roulez ${holding} piste ${runway}, maintenez avant la piste ${runway}, ${setting}`,
      reply: phrase`Je roule ${holding} piste ${runway}, je maintiens avant la piste ${runway}, ${setting}, ${short}`,
      items: [
        item('position', holding.written),
        item('runway', `piste ${runway.written}`),
        item('holding', 'je maintiens avant'),
        item('qnh', setting.written),
        item('callsign', short.written),
      ],
      note: 'L’attente avant la piste se répète toujours en toutes lettres. « Roger » ou « wilco » ne suffisent pas.',
    },
    {
      id: 'to-tower',
      situation: `Essais moteur terminés, vous êtes au ${holding.written}.`,
      heard: phrase`${short}, contactez Le Versoud Tour ${TOWER}`,
      reply: phrase`Je contacte Le Versoud Tour ${TOWER}, ${short}`,
      items: [
        item('station', 'Le Versoud Tour'),
        item('frequency', TOWER.written),
        item('callsign', short.written),
      ],
      note: 'La nouvelle fréquence se répète toujours, avant de changer.',
    },
    {
      id: 'ready',
      situation: 'Vous êtes prêt. Vous appelez la Tour pour la première fois.',
      reply: phrase`Le Versoud Tour, ${full}, bonjour, ${holding} piste ${runway}, prêt au départ`,
      items: [
        item('station', 'Le Versoud Tour'),
        item('callsign', full.written),
        item('position', holding.written),
        item('intentions', 'prêt au départ'),
      ],
      note: 'Dites « départ ». Le mot « décollage » est réservé à l’autorisation de décoller ou à son annulation.',
    },
    {
      id: 'hold-short',
      situation: 'Un avion est en finale.',
      heard: phrase`${short}, maintenez avant la piste ${runway}, trafic en courte finale`,
      reply: phrase`Je maintiens avant la piste ${runway}, ${short}`,
      items: [
        item('holding', 'je maintiens avant'),
        item('runway', `piste ${runway.written}`),
        item('callsign', short.written),
      ],
      note: 'Tant que vous n’avez pas une clairance contraire, vous ne franchissez pas le point d’attente.',
    },
    {
      id: 'line-up',
      situation: 'L’avion a atterri et dégagé la piste.',
      heard: phrase`${short}, alignez-vous piste ${runway} et attendez`,
      reply: phrase`Je m’aligne piste ${runway} et j’attends, ${short}`,
      items: [
        item('clearance', 'je m’aligne'),
        item('runway', `piste ${runway.written}`),
        item('holding', 'j’attends'),
        item('callsign', short.written),
      ],
      note: 'S’aligner n’autorise pas à décoller. « J’attends » montre que vous l’avez compris.',
    },
    {
      id: 'take-off',
      situation: 'Vous êtes aligné.',
      heard: phrase`${short}, ${blowing}, piste ${runway} autorisé décollage, rappelez point ${point}`,
      reply: phrase`Piste ${runway} autorisé décollage, je rappelle point ${point}, ${short}`,
      items: [
        item('runway', `piste ${runway.written}`),
        item('clearance', 'autorisé décollage'),
        item('report', `je rappelle point ${point.written}`),
        item('callsign', short.written),
      ],
      note: `Le vent est une information : inutile de le répéter. ${DEPARTURE_PATH[conditions.runway]}`,
    },
  ]
}

function withLyonInformation(conditions: RadioConditions): RadioExchange[] {
  const { full, short, point, setting, squawk, cruise } = termsOf(conditions)

  return [
    {
      id: 'leaving-the-zone',
      situation: `Vous passez le point ${point.written} à ${ALTITUDE_LEAVING_THE_ZONE.written}, en montée. La Tour vous a demandé de rappeler.`,
      reply: phrase`${short}, point ${point}, ${ALTITUDE_LEAVING_THE_ZONE}, en montée vers ${cruise}`,
      items: [
        item('callsign', short.written),
        item('position', `point ${point.written}`),
        item('position', ALTITUDE_LEAVING_THE_ZONE.written),
      ],
      note: 'Un compte rendu tient en trois mots : qui, où, à quelle altitude.',
    },
    {
      id: 'to-lyon',
      situation: 'La Tour vous transfère.',
      heard: phrase`${short}, contactez Lyon Information ${LYON_INFORMATION}, au revoir`,
      reply: phrase`Je contacte Lyon Information ${LYON_INFORMATION}, ${short}, au revoir`,
      items: [
        item('station', 'Lyon Information'),
        item('frequency', LYON_INFORMATION.written),
        item('callsign', short.written),
      ],
      note: 'Près de Belledonne, de la Chartreuse et du Vercors, l’AIP prévient que le contact avec Lyon n’est pas garanti sous 8 000 ft. Sans réponse, revenez sur la fréquence précédente.',
    },
    {
      id: 'lyon-first-call',
      situation: `Votre montée est terminée, vous appelez Lyon. Vous êtes au-dessus de la vallée, près du point ${point.written}, ${cruise.written.startsWith('niveau') ? 'au' : 'à'} ${cruise.written}. Vous faites un vol local, avec retour au Versoud.`,
      reply: phrase`Lyon Information, ${full}, bonjour, DR400, vol local au départ et à destination du Versoud, proche du point ${point}, ${cruise}, demande information de vol`,
      items: [
        item('station', 'Lyon Information'),
        item('callsign', full.written),
        item('aircraft', 'DR400'),
        item('intentions', 'au départ et à destination du Versoud'),
        item('position', `proche du point ${point.written}`),
        item('position', cruise.written),
        item('intentions', 'demande information de vol'),
      ],
      note: 'Nouvelle station : l’indicatif redevient complet. Préparez la phrase avant d’appuyer : qui, quoi, d’où, vers où, position, altitude, demande.',
    },
    {
      id: 'squawk',
      situation: 'Lyon vous répond.',
      heard: phrase`${short}, Lyon Information, bonjour, transpondeur ${squawk}, ${setting}`,
      reply: phrase`Transpondeur ${squawk}, ${setting}, ${short}`,
      items: [
        item('squawk', `transpondeur ${squawk.written}`),
        item('qnh', setting.written),
        item('callsign', short.written),
      ],
      note: 'Le code et le calage se répètent toujours. En niveau de vol, gardez 1013 et affichez ce calage en redescendant.',
    },
    {
      id: 'traffic',
      situation: 'Vous cherchez l’avion annoncé, mais vous ne le voyez pas.',
      heard: phrase`${short}, trafic à onze heures, trois milles, en sens opposé`,
      reply: phrase`Pas de contact visuel, ${short}`,
      items: [item('instruction', 'Pas de contact visuel'), item('callsign', short.written)],
      note: 'Si vous le voyez : « trafic en vue ». Lyon vous informe. Éviter l’autre avion reste votre travail.',
    },
    {
      id: 'back-to-tower',
      situation: 'Vous avez annoncé votre retour au Versoud.',
      heard: phrase`${short}, transpondeur ${digits('7000')}, contactez Le Versoud Tour ${TOWER}, au revoir`,
      reply: phrase`Transpondeur ${digits('7000')}, je contacte Le Versoud Tour ${TOWER}, ${short}, au revoir`,
      items: [
        item('squawk', 'transpondeur 7000'),
        item('station', 'Le Versoud Tour'),
        item('frequency', TOWER.written),
        item('callsign', short.written),
      ],
      note: 'Deux éléments à répéter dans le même message : le code, puis la fréquence.',
    },
  ]
}

function arrival(conditions: RadioConditions): RadioExchange[] {
  const { full, short, runway, point, setting, blowing, circuit, information } = termsOf(conditions)

  const joining: RadioExchange[] = [
    {
      id: 'tower-return-call',
      situation: `Vous avez réécouté l’ATIS : toujours l’information ${information.written}. Vous approchez du point ${point.written}, à ${ALTITUDE_LEAVING_THE_ZONE.written}.`,
      reply: phrase`Le Versoud Tour, ${full}, bonjour, DR400, proche du point ${point}, ${ALTITUDE_LEAVING_THE_ZONE}, information ${information}, pour atterrissage`,
      items: [
        item('station', 'Le Versoud Tour'),
        item('callsign', full.written),
        item('aircraft', 'DR400'),
        item('position', `proche du point ${point.written}`),
        item('position', ALTITUDE_LEAVING_THE_ZONE.written),
        item('information', `information ${information.written}`),
        item('intentions', 'pour atterrissage'),
      ],
      note: 'L’appel se fait avant d’entrer dans la zone à radio obligatoire (RMZ). Au sud-ouest, elle commence juste après le point SW : n’attendez pas d’y être.',
    },
    {
      id: 'join-downwind',
      situation: 'La Tour vous répond.',
      heard: phrase`${short}, Le Versoud Tour, bonjour, entrez vent arrière ${circuit} piste ${runway}, ${setting}, rappelez vent arrière`,
      reply: phrase`J’entre vent arrière ${circuit} piste ${runway}, ${setting}, je rappelle vent arrière, ${short}`,
      items: [
        item('instruction', `vent arrière ${circuit.written}`),
        item('runway', `piste ${runway.written}`),
        item('qnh', setting.written),
        item('report', 'je rappelle vent arrière'),
        item('callsign', short.written),
      ],
      note: 'Le circuit avion se fait au nord-ouest de la piste, à 1 700 ft, sans dépasser l’autoroute.',
    },
    {
      id: 'downwind',
      situation: 'Vous êtes en vent arrière.',
      reply: phrase`${short}, vent arrière ${circuit} piste ${runway}`,
      items: [
        item('callsign', short.written),
        item('position', 'vent arrière'),
        item('runway', `piste ${runway.written}`),
      ],
      note: 'Annoncez la position au moment où vous y êtes, pas avant.',
    },
  ]

  const finalReport: RadioExchange = {
    id: 'report-final',
    situation: 'Un avion vous précède dans le circuit.',
    heard: phrase`${short}, numéro deux, suivez le DR400 en base, rappelez finale piste ${runway}`,
    reply: phrase`Numéro deux, je suis le DR400 en base, je rappelle finale piste ${runway}, ${short}`,
    items: [
      item('instruction', 'numéro deux'),
      item('instruction', 'je suis le DR400 en base'),
      item('report', 'je rappelle finale'),
      item('runway', `piste ${runway.written}`),
      item('callsign', short.written),
    ],
    note: 'Si vous ne voyez pas l’avion à suivre, dites-le tout de suite : « pas de contact visuel ».',
  }

  const landing: RadioExchange[] = [
    {
      id: 'landing',
      situation: BEFORE_LANDING[conditions.arrivalEvent],
      heard: phrase`${short}, ${blowing}, piste ${runway} autorisé atterrissage`,
      reply: phrase`Piste ${runway} autorisé atterrissage, ${short}`,
      items: [
        item('runway', `piste ${runway.written}`),
        item('clearance', 'autorisé atterrissage'),
        item('callsign', short.written),
      ],
      note: 'Sans cette autorisation, vous remettez les gaz.',
    },
    {
      id: 'to-ground',
      situation: 'Vous avez atterri et ralenti.',
      heard: phrase`${short}, quand piste dégagée contactez Sol ${GROUND}`,
      reply: phrase`Quand piste dégagée je contacte Sol ${GROUND}, ${short}`,
      items: [
        item('station', 'Sol'),
        item('frequency', GROUND.written),
        item('callsign', short.written),
      ],
      note: 'La piste est dégagée quand l’avion entier a franchi le point d’attente.',
    },
    {
      id: 'taxi-in',
      situation: `Vous avez franchi le point d’attente et vous passez sur ${GROUND.written}.`,
      reply: phrase`Le Versoud Sol, ${full}, piste dégagée, demande roulage jusqu’au parking`,
      items: [
        item('station', 'Le Versoud Sol'),
        item('callsign', full.written),
        item('position', 'piste dégagée'),
        item('intentions', 'demande roulage'),
      ],
      note: 'Dégagez la piste, arrêtez-vous et attendez la réponse avant de rouler.',
    },
    {
      id: 'taxi-to-parking',
      situation: 'Le Sol vous répond.',
      heard: phrase`${short}, Le Versoud Sol, roulez jusqu’au parking`,
      reply: phrase`Je roule jusqu’au parking, ${short}`,
      items: [item('instruction', 'je roule jusqu’au parking'), item('callsign', short.written)],
      note: 'Le vol est terminé quand l’avion est au parking, moteur coupé.',
    },
  ]

  return [...joining, finalReport, ...eventOf(conditions), ...landing]
}

function eventOf(conditions: RadioConditions): RadioExchange[] {
  const { short, runway, circuit } = termsOf(conditions)

  if (conditions.arrivalEvent === 'extended-downwind') {
    return [
      {
        id: 'extended-downwind',
        situation: 'L’avion qui vous précède est plus lent que prévu.',
        heard: phrase`${short}, allongez vent arrière, je vous rappelle pour la base`,
        reply: phrase`J’allonge vent arrière, j’attends votre rappel pour la base, ${short}`,
        items: [
          item('instruction', 'j’allonge vent arrière'),
          item('holding', 'j’attends votre rappel'),
          item('callsign', short.written),
        ],
        note: 'Gardez l’altitude et la piste en vue. Si le relief ou un nuage vous gêne, dites « impossible » et la raison.',
      },
      {
        id: 'turn-base',
        situation: 'L’avion qui vous précède est en courte finale.',
        heard: phrase`${short}, tournez en base, rappelez finale piste ${runway}`,
        reply: phrase`Je tourne en base, je rappelle finale piste ${runway}, ${short}`,
        items: [
          item('instruction', 'je tourne en base'),
          item('report', 'je rappelle finale'),
          item('runway', `piste ${runway.written}`),
          item('callsign', short.written),
        ],
        note: 'On vous a demandé d’attendre : vous ne tournez en base qu’à ce signal.',
      },
    ]
  }

  if (conditions.arrivalEvent === 'go-around') {
    return [
      {
        id: 'go-around',
        situation: 'Vous êtes en finale. Un avion est encore sur la piste.',
        heard: phrase`${short}, remettez les gaz`,
        reply: phrase`Je remets les gaz, ${short}`,
        items: [item('instruction', 'je remets les gaz'), item('callsign', short.written)],
        note: 'Pilotez d’abord, répondez ensuite. L’avion doit déjà monter quand vous parlez.',
      },
      {
        id: 'second-circuit',
        situation: 'Vous êtes en montée, stabilisé.',
        heard: phrase`${short}, rappelez vent arrière ${circuit} piste ${runway}`,
        reply: phrase`Je rappelle vent arrière ${circuit} piste ${runway}, ${short}`,
        items: [
          item('report', 'je rappelle vent arrière'),
          item('runway', `piste ${runway.written}`),
          item('callsign', short.written),
        ],
        note: 'Une remise de gaz est une manœuvre normale. Refaites un circuit sans vous presser.',
      },
    ]
  }

  return []
}

function termsOf(conditions: RadioConditions) {
  return {
    full: callsign(conditions.registration),
    short: shortCallsign(conditions.registration),
    information: letter(conditions.information),
    runway: digits(conditions.runway),
    holding: DEPARTURE_END[conditions.runway],
    point: POINT_AHEAD[conditions.runway],
    circuit: CIRCUIT[conditions.runway],
    blowing: wind(conditions.wind),
    setting: qnh(conditions.qnh),
    squawk: digits(conditions.squawk),
    cruise: cruiseLevel(conditions.cruiseAltitude),
  }
}

function plain(text: string): Term {
  return { written: text, spoken: text }
}
