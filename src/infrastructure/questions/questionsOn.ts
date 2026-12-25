import type { ChartSymbol } from '../../domain/chartSymbol'
import type { Level, Question, Theme } from '../../domain/question'

interface QuestionDraft {
  readonly id: string
  readonly symbol?: ChartSymbol
  readonly message?: string
  readonly statement: string
  readonly right: string
  readonly wrong: readonly [string, string, string]
  readonly explanation: string
  readonly references: readonly string[]
}

export function questionsOn(theme: Theme, level: Level, drafts: readonly QuestionDraft[]): Question[] {
  return drafts.map(({ right, wrong, ...draft }) => {
    const wrongChoices = wrong.map((text) => ({ text, correct: false }))

    return { ...draft, theme, level, choices: [{ text: right, correct: true }, ...wrongChoices] }
  })
}
