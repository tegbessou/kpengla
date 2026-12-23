import { describe, expect, it } from 'vitest'
import { examReadiness, isExamOpen, prepareExam } from '../../src/domain/examBriefing'
import { newMastery, recordAnswer, type Mastery } from '../../src/domain/mastery'
import { THEMES, type Level, type Question, type Theme } from '../../src/domain/question'
import { aQuestion } from './fixtures'

const TODAY = new Date('2026-12-21T10:00:00')
const TOMORROW = new Date('2026-12-22T10:00:00')
const LEVELS: Level[] = [1, 2, 3]
const keepOrder = <T>(items: readonly T[]): T[] => [...items]

const bank: Question[] = THEMES.flatMap((theme) =>
  LEVELS.flatMap((level) =>
    Array.from({ length: 5 }, (_, index) => aQuestion({ id: `${theme}-${level}-${index}`, theme, level })),
  ),
)

function seen(questions: Question[], from: Mastery = newMastery(), on = TODAY): Mastery {
  return questions.reduce((mastery, question) => recordAnswer(mastery, question, true, on), from)
}

const firstOfEachTheme = (count: number, except?: Theme) =>
  THEMES.filter((theme) => theme !== except).flatMap((theme) => bank.filter((q) => q.theme === theme).slice(0, count))

describe('Exam lock', () => {
  it('is closed at first and tells how many questions are still to see', () => {
    const readiness = examReadiness(bank, newMastery(), TODAY)

    expect(isExamOpen(readiness)).toBe(false)
    expect(readiness[0]).toEqual({ theme: 'traffic', weather: 'unknown', stillToSee: 10 })
  })

  it('opens with clear weather and ten questions seen in every theme', () => {
    expect(isExamOpen(examReadiness(bank, seen(firstOfEachTheme(10)), TODAY))).toBe(true)
  })

  it('stays closed when one theme lacks a single question', () => {
    const almost = seen(bank.filter((q) => q.theme === 'safety').slice(0, 9), seen(firstOfEachTheme(10, 'safety')))

    expect(isExamOpen(examReadiness(bank, almost, TODAY))).toBe(false)
  })

  it('closes again when reviews fall due', () => {
    expect(isExamOpen(examReadiness(bank, seen(firstOfEachTheme(10)), TOMORROW))).toBe(false)
  })
})

describe('Exam questions', () => {
  it('covers every theme with a fixed mix of levels', () => {
    const chosen = prepareExam(bank, newMastery(), keepOrder)
    const atLevel = (level: Level) => chosen.filter((question) => question.level === level).length

    expect(new Set(chosen.map((question) => question.id)).size).toBe(20)
    expect([atLevel(1), atLevel(2), atLevel(3)]).toEqual([6, 8, 6])
    for (const theme of THEMES) {
      expect(chosen.filter((question) => question.theme === theme).length).toBeGreaterThanOrEqual(3)
    }
  })

  it('shuffles the choices of each question', () => {
    const reverse = <T>(items: readonly T[]): T[] => [...items].reverse()

    expect(prepareExam(bank, newMastery(), reverse)[0]!.choices.map((choice) => choice.correct)).toEqual([false, true])
  })

  it('knows a question was seen even in progress saved without the date', () => {
    const levelOne = bank.filter((q) => q.theme === 'traffic' && q.level === 1)
    const undated: Mastery = { themes: {}, reviews: { [levelOne[0]!.id]: { successes: 1, dueOn: '2026-12-30' } } }

    expect(prepareExam(bank, undated, keepOrder).map((q) => q.id)).not.toContain(levelOne[0]!.id)
  })

  it('prefers questions never seen, then those seen longest ago', () => {
    const trafficLevelOne = bank.filter((q) => q.theme === 'traffic' && q.level === 1)
    const [recent, old, ...unseen] = trafficLevelOne as [Question, Question, ...Question[]]
    const mastery = seen([recent], seen([old], newMastery(), TODAY), TOMORROW)
    const pick = (available: Question[]) =>
      prepareExam([...available, ...bank.filter((q) => !trafficLevelOne.includes(q))], mastery, keepOrder)
        .find((q) => q.theme === 'traffic' && q.level === 1)!.id

    expect(pick(trafficLevelOne)).toBe(unseen[0]!.id)
    expect(pick([recent, old])).toBe(old.id)
  })
})
