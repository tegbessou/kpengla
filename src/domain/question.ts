import type { ChartSymbol } from './chartSymbol'

export type Level = 1 | 2 | 3

export type Subject =
  | 'air-law'
  | 'human-performance'
  | 'meteorology'
  | 'communications'
  | 'navigation'
  | 'principles-of-flight'
  | 'operational-procedures'
  | 'performance-and-planning'
  | 'aircraft-knowledge'

export type Theme =
  | 'traffic'
  | 'airspace'
  | 'procedures'
  | 'licences'
  | 'information'
  | 'safety'
  | 'atmosphere'
  | 'wind'
  | 'clouds'
  | 'fronts'
  | 'hazards'
  | 'reports'
  | 'physiology'
  | 'senses'
  | 'health'
  | 'decision'
  | 'lift'
  | 'stall'
  | 'stability'
  | 'mechanics'
  | 'charts'
  | 'dead-reckoning'
  | 'radionavigation'
  | 'loading'
  | 'performance'
  | 'planning'
  | 'airframe'
  | 'engine'
  | 'instruments'
  | 'fire'
  | 'shear'
  | 'emergency'
  | 'runways'
  | 'phraseology'
  | 'exchanges'
  | 'distress'

export const THEMES_OF: Readonly<Record<Subject, readonly Theme[]>> = {
  'air-law': ['traffic', 'airspace', 'procedures', 'licences', 'information', 'safety'],
  'human-performance': ['physiology', 'senses', 'health', 'decision'],
  meteorology: ['atmosphere', 'wind', 'clouds', 'fronts', 'hazards', 'reports'],
  communications: ['phraseology', 'exchanges', 'distress'],
  navigation: ['charts', 'dead-reckoning', 'radionavigation'],
  'principles-of-flight': ['lift', 'stall', 'stability', 'mechanics'],
  'operational-procedures': ['fire', 'shear', 'emergency', 'runways'],
  'performance-and-planning': ['loading', 'performance', 'planning'],
  'aircraft-knowledge': ['airframe', 'engine', 'instruments'],
}

export const SUBJECTS = Object.keys(THEMES_OF) as readonly Subject[]

export interface Choice {
  readonly text: string
  readonly correct: boolean
}

export interface Question {
  readonly id: string
  readonly theme: Theme
  readonly level: Level
  readonly symbol?: ChartSymbol
  readonly message?: string
  readonly statement: string
  readonly choices: readonly Choice[]
  readonly explanation: string
  readonly references: readonly string[]
}

export function questionsOf(bank: readonly Question[], subject: Subject): Question[] {
  return bank.filter((question) => THEMES_OF[subject].includes(question.theme))
}

export function subjectOf(theme: Theme): Subject {
  return SUBJECTS.find((subject) => THEMES_OF[subject].includes(theme))!
}
