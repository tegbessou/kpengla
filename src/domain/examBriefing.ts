import type { Shuffle } from './briefing'
import { lastSeenOn, wasSeen, type Mastery } from './mastery'
import { THEMES, type Level, type Question, type Theme } from './question'
import { weatherOver, type Weather } from './weather'

const QUESTIONS_TO_SEE_PER_THEME = 10
const LEVELS: readonly Level[] = [1, 2, 3]
const THEMES_WITH_ONE_MORE_QUESTION = 2

export interface ThemeReadiness {
  readonly theme: Theme
  readonly weather: Weather
  readonly stillToSee: number
}

export function examReadiness(bank: readonly Question[], mastery: Mastery, on: Date): ThemeReadiness[] {
  return THEMES.map((theme) => {
    const themeQuestions = bank.filter((question) => question.theme === theme)
    const seen = themeQuestions.filter((question) => wasSeen(mastery, question.id)).length

    return {
      theme,
      weather: weatherOver(themeQuestions, mastery, on),
      stillToSee: Math.max(0, QUESTIONS_TO_SEE_PER_THEME - seen),
    }
  })
}

export function isReady(readiness: ThemeReadiness): boolean {
  return readiness.weather === 'clear' && readiness.stillToSee === 0
}

export function isExamOpen(readiness: readonly ThemeReadiness[]): boolean {
  return readiness.every(isReady)
}

export function prepareExam(bank: readonly Question[], mastery: Mastery, shuffle: Shuffle): Question[] {
  const leastRecentFirst = shuffle(bank).sort((one, other) =>
    lastSeenOn(mastery, one.id).localeCompare(lastSeenOn(mastery, other.id)),
  )
  const pick = (theme: Theme, level: Level, count: number) =>
    leastRecentFirst.filter((question) => question.theme === theme && question.level === level).slice(0, count)

  const themesWithOneMore = shuffle(THEMES).slice(0, THEMES_WITH_ONE_MORE_QUESTION)
  const chosen = THEMES.flatMap((theme) =>
    LEVELS.flatMap((level) => pick(theme, level, level === 2 && themesWithOneMore.includes(theme) ? 2 : 1)),
  )

  return shuffle(chosen).map((question) => ({ ...question, choices: shuffle(question.choices) }))
}
