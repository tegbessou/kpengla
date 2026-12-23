export type Level = 1 | 2 | 3

export type Theme = 'traffic' | 'airspace' | 'procedures' | 'licences' | 'information' | 'safety'

export const THEMES: readonly Theme[] = ['traffic', 'airspace', 'procedures', 'licences', 'information', 'safety']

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
