import type { Level, Question, Theme } from './question'

const RECENT_ANSWERS = 5
const RIGHT_ANSWERS_TO_GO_UP = 4
const RIGHT_ANSWERS_TO_GO_DOWN = 2
const NEVER_SEEN = ''
const SEEN_ON_UNKNOWN_DAY = '0000-00-00'
const REVIEW_INTERVALS_IN_DAYS = [1, 3, 7, 16, 35]

export interface ThemeProgress {
  readonly level: Level
  readonly recentAnswers: readonly boolean[]
}

export interface Review {
  readonly successes: number
  readonly dueOn: string
  readonly seenOn?: string
}

export interface Mastery {
  readonly themes: Readonly<Partial<Record<Theme, ThemeProgress>>>
  readonly reviews: Readonly<Record<string, Review>>
}

export function newMastery(): Mastery {
  return { themes: {}, reviews: {} }
}

export function levelOf(mastery: Mastery, theme: Theme): Level {
  return mastery.themes[theme]?.level ?? 1
}

export function wasSeen(mastery: Mastery, questionId: string): boolean {
  return mastery.reviews[questionId] !== undefined
}

export function lastSeenOn(mastery: Mastery, questionId: string): string {
  const review = mastery.reviews[questionId]
  if (!review) return NEVER_SEEN

  return review.seenOn ?? SEEN_ON_UNKNOWN_DAY
}

export function isDue(mastery: Mastery, questionId: string, on: Date): boolean {
  const review = mastery.reviews[questionId]

  return review !== undefined && review.dueOn <= calendarDay(on)
}

export function recordAnswer(mastery: Mastery, question: Question, correct: boolean, on: Date): Mastery {
  return {
    themes: { ...mastery.themes, [question.theme]: progressAfter(mastery, question.theme, correct) },
    reviews: reviewAnswer(mastery, question, correct, on).reviews,
  }
}

export function reviewAnswer(mastery: Mastery, question: Question, correct: boolean, on: Date): Mastery {
  const review = { ...reviewAfter(mastery, question.id, correct, on), seenOn: calendarDay(on) }

  return { ...mastery, reviews: { ...mastery.reviews, [question.id]: review } }
}

function progressAfter(mastery: Mastery, theme: Theme, correct: boolean): ThemeProgress {
  const level = levelOf(mastery, theme)
  const previousAnswers = mastery.themes[theme]?.recentAnswers ?? []
  const recentAnswers = [...previousAnswers, correct].slice(-RECENT_ANSWERS)

  const newLevel = levelAfter(level, recentAnswers)
  if (newLevel !== level) return { level: newLevel, recentAnswers: [] }

  return { level, recentAnswers }
}

function levelAfter(level: Level, recentAnswers: readonly boolean[]): Level {
  if (recentAnswers.length < RECENT_ANSWERS) return level

  const rightAnswers = recentAnswers.filter(Boolean).length
  if (rightAnswers >= RIGHT_ANSWERS_TO_GO_UP) return level === 1 ? 2 : 3
  if (rightAnswers <= RIGHT_ANSWERS_TO_GO_DOWN) return level === 3 ? 2 : 1

  return level
}

function reviewAfter(mastery: Mastery, questionId: string, correct: boolean, on: Date): Review {
  if (!correct) return { successes: 0, dueOn: calendarDay(on) }

  const previous = mastery.reviews[questionId]
  if (previous && !isDue(mastery, questionId, on)) return previous

  const successes = (previous?.successes ?? 0) + 1
  const longestInterval = REVIEW_INTERVALS_IN_DAYS.length
  const interval = REVIEW_INTERVALS_IN_DAYS[Math.min(successes, longestInterval) - 1]!

  return { successes, dueOn: calendarDay(daysAfter(on, interval)) }
}

function daysAfter(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

function calendarDay(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${date.getFullYear()}-${month}-${day}`
}
