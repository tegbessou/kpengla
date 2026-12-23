export type Level = 1 | 2 | 3

export type Theme = 'traffic' | 'airspace' | 'procedures'

export const THEMES: readonly Theme[] = ['traffic', 'airspace', 'procedures']

export interface Choice {
  readonly text: string
  readonly correct: boolean
}

export interface Question {
  readonly id: string
  readonly theme: Theme
  readonly level: Level
  readonly statement: string
  readonly choices: readonly Choice[]
  readonly explanation: string
  readonly references: readonly string[]
}
