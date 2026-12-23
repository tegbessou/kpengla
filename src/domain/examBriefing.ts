import type { Shuffle } from './briefing'
import { EXAM_FORMATS } from './exam'
import { QUESTIONS_PER_FLIGHT } from './flight'
import { lastSeenOn, wasSeen, type Mastery } from './mastery'
import { questionsOf, THEMES_OF, type Level, type Question, type Subject, type Theme } from './question'
import { weatherOver, type Weather } from './weather'

const MOST_QUESTIONS_TO_SEE_PER_THEME = 10
const SHARE_OF_LEVEL_ONE = 0.3
const SHARE_OF_LEVEL_THREE = 0.3

export interface ThemeReadiness {
  readonly theme: Theme
  readonly weather: Weather
  readonly stillToSee: number
}

export function isSubjectOpen(bank: readonly Question[], subject: Subject): boolean {
  const available = questionsOf(bank, subject).length

  return available >= QUESTIONS_PER_FLIGHT && available >= EXAM_FORMATS[subject].questions
}

export function examReadiness(
  bank: readonly Question[],
  subject: Subject,
  mastery: Mastery,
  on: Date,
): ThemeReadiness[] {
  return THEMES_OF[subject].map((theme) => {
    const themeQuestions = bank.filter((question) => question.theme === theme)
    const toSee = Math.min(MOST_QUESTIONS_TO_SEE_PER_THEME, Math.ceil(themeQuestions.length / 2))
    const seen = themeQuestions.filter((question) => wasSeen(mastery, question.id)).length

    return {
      theme,
      weather: weatherOver(themeQuestions, mastery, on),
      stillToSee: Math.max(0, toSee - seen),
    }
  })
}

export function isReady(readiness: ThemeReadiness): boolean {
  return readiness.weather === 'clear' && readiness.stillToSee === 0
}

export function isExamOpen(readiness: readonly ThemeReadiness[]): boolean {
  return readiness.length > 0 && readiness.every(isReady)
}

export function prepareExam(
  bank: readonly Question[],
  subject: Subject,
  mastery: Mastery,
  shuffle: Shuffle,
): Question[] {
  const themes = shuffle(THEMES_OF[subject])
  const available = shuffle(questionsOf(bank, subject)).sort((one, other) =>
    lastSeenOn(mastery, one.id).localeCompare(lastSeenOn(mastery, other.id)),
  )

  const chosen = levelsOfExam(subject).map((level, position) => {
    const question = takeClosest(available, themes[position % themes.length]!, level)
    if (!question) throw new Error(`Not enough questions for an exam in ${subject}`)

    return question
  })

  return shuffle(chosen).map((question) => ({ ...question, choices: shuffle(question.choices) }))
}

function levelsOfExam(subject: Subject): Level[] {
  const total = EXAM_FORMATS[subject].questions
  const levelOne = Math.floor(total * SHARE_OF_LEVEL_ONE)
  const levelThree = Math.floor(total * SHARE_OF_LEVEL_THREE)
  const levelTwo = total - levelOne - levelThree

  return [...repeat(1, levelOne), ...repeat(2, levelTwo), ...repeat(3, levelThree)]
}

function repeat(level: Level, count: number): Level[] {
  return Array<Level>(count).fill(level)
}

function takeClosest(available: Question[], theme: Theme, level: Level): Question | undefined {
  const closest =
    available.find((question) => question.theme === theme && question.level === level) ??
    available.find((question) => question.level === level) ??
    available[0]
  if (closest) available.splice(available.indexOf(closest), 1)

  return closest
}
