import { QUESTIONS_PER_FLIGHT } from './flight'
import { isDue, levelOf, wasSeen, type Mastery } from './mastery'
import type { Question } from './question'

export type Shuffle = <T>(items: readonly T[]) => T[]

enum Priority {
  DueForReview,
  NewWithinReach,
  NewAndHarder,
  StillFresh,
}

export function prepareQuestions(
  bank: readonly Question[],
  mastery: Mastery,
  on: Date,
  shuffle: Shuffle,
): Question[] {
  const byPriority = shuffle(bank).sort(
    (one, other) => priorityOf(one, mastery, on) - priorityOf(other, mastery, on) || harderLast(one, other),
  )
  const chosen = byPriority.slice(0, QUESTIONS_PER_FLIGHT)

  return shuffle(chosen).map((question) => ({ ...question, choices: shuffle(question.choices) }))
}

function priorityOf(question: Question, mastery: Mastery, on: Date): Priority {
  if (isDue(mastery, question.id, on)) return Priority.DueForReview
  if (wasSeen(mastery, question.id)) return Priority.StillFresh

  return question.level <= levelOf(mastery, question.theme) ? Priority.NewWithinReach : Priority.NewAndHarder
}

function harderLast(one: Question, other: Question): number {
  return one.level - other.level
}
