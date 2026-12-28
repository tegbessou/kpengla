import type { CalculationKind } from '../domain/calculation'
import type { NavigationPhase } from '../domain/navigationFlight'
import type { Level, Subject, Theme } from '../domain/question'
import type { ReadbackKind } from '../domain/radioFlight'
import type { Weather } from '../domain/weather'

export const SUBJECT_LABELS: Record<Subject, string> = {
  'air-law': 'Droit aérien',
  'human-performance': 'Performance humaine',
  meteorology: 'Météorologie',
  communications: 'Communications',
  navigation: 'Navigation',
  'principles-of-flight': 'Principes du vol',
  'operational-procedures': 'Procédures opérationnelles',
  'performance-and-planning': 'Performances et préparation du vol',
  'aircraft-knowledge': 'Connaissance de l’aéronef',
}

export const THEME_LABELS: Record<Theme, string> = {
  traffic: 'Priorités et signaux',
  airspace: 'Espaces aériens et VMC',
  procedures: 'Hauteurs, plans de vol et transpondeur',
  licences: 'Licences, médical et documents',
  information: 'Aérodromes et information aéronautique',
  safety: 'Détresse, interception et cadre international',
  atmosphere: 'Atmosphère et altimétrie',
  wind: 'Vent',
  clouds: 'Nuages, brouillard et précipitations',
  fronts: 'Masses d’air, fronts et pression',
  hazards: 'Dangers pour le vol',
  reports: 'Messages et cartes',
  physiology: 'Oxygène, respiration et pression',
  senses: 'Vision, équilibre et illusions',
  health: 'Santé et fatigue',
  decision: 'Attitudes et décision',
  lift: 'Portance et traînée',
  stall: 'Décrochage et vrille',
  stability: 'Stabilité et commandes',
  mechanics: 'Mécanique du vol et hélice',
  charts: 'Cartes et caps',
  'dead-reckoning': 'Estime et vent',
  radionavigation: 'Radionavigation et GPS',
  loading: 'Masse et centrage',
  performance: 'Performances',
  planning: 'Carburant et préparation',
  airframe: 'Cellule et circuits',
  engine: 'Moteur et hélice',
  instruments: 'Instruments de bord',
  fire: 'Feu et fumée',
  shear: 'Cisaillement et sillage',
  emergency: 'Atterrissages d’urgence',
  runways: 'Pistes, roulage et bruit',
  phraseology: 'Alphabet, nombres et expressions',
  exchanges: 'Appels et échanges',
  distress: 'Détresse et panne radio',
}

export const LEVEL_LABELS: Record<Level, string> = {
  1: 'Connaître',
  2: 'Appliquer',
  3: 'Déjouer les pièges',
}

export const WEATHER_LABELS: Record<Weather, string> = {
  unknown: 'Pas encore exploré',
  clear: 'Beau temps',
  cloudy: 'Ça se couvre',
  overcast: 'Couvert, à réviser',
}

export const CALCULATION_LABELS: Record<CalculationKind, string> = {
  'leg-time': 'Temps sans vent',
  'ground-speed': 'Temps avec le vent',
  drift: 'Dérive et cap',
  estimate: 'Estimée à recaler',
  fuel: 'Essence à l’arrivée',
  diversion: 'Déroutement',
}

export const PHASE_LABELS: Record<NavigationPhase, string> = {
  preparation: 'Préparation',
  flight: 'En vol',
}

export const READBACK_LABELS: Record<ReadbackKind, string> = {
  station: 'Station',
  callsign: 'Indicatif',
  aircraft: 'Type d’avion',
  position: 'Position ou altitude',
  information: 'Information ATIS',
  intentions: 'Intentions ou demande',
  runway: 'Piste',
  holding: 'Attente',
  clearance: 'Clairance',
  qnh: 'Calage',
  wind: 'Vent',
  frequency: 'Fréquence',
  squawk: 'Transpondeur',
  report: 'Compte rendu à faire',
  instruction: 'Instruction ou réponse',
}
