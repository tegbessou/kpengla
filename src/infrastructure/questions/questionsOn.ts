import type { Level, Question, Theme } from '../../domain/question'

interface QuestionDraft {
  readonly id: string
  readonly statement: string
  readonly right: string
  readonly wrong: readonly [string, string, string]
  readonly explanation: string
  readonly references: readonly string[]
}

export function questionsOn(theme: Theme, level: Level, drafts: readonly QuestionDraft[]): Question[] {
  return drafts.map(({ id, statement, right, wrong, explanation, references }) => {
    const wrongChoices = wrong.map((text) => ({ text, correct: false }))

    return { id, theme, level, statement, choices: [{ text: right, correct: true }, ...wrongChoices], explanation, references }
  })
}
