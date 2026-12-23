import { describe, expect, it } from 'vitest'
import { prepareQuestions } from '../../src/domain/briefing'
import { newMastery, recordAnswer } from '../../src/domain/mastery'
import { aQuestion, questionsAtLevel } from './fixtures'

const TODAY = new Date('2026-12-21T10:00:00')
const TOMORROW = new Date('2026-12-22T10:00:00')
const keepOrder = <T>(items: readonly T[]): T[] => [...items]

const ids = (questions: { id: string }[]) => questions.map((question) => question.id)

describe('Briefing', () => {
  it('starts with questions of the current level', () => {
    const bank = [...questionsAtLevel(2, 10), ...questionsAtLevel(1, 10)]

    const chosen = prepareQuestions(bank, newMastery(), TODAY, keepOrder)

    expect(chosen.every((question) => question.level === 1)).toBe(true)
  })

  it('puts questions due for review first', () => {
    const bank = questionsAtLevel(1, 15)
    const lastOne = bank[14]!
    const mastery = recordAnswer(newMastery(), lastOne, true, TODAY)

    expect(ids(prepareQuestions(bank, mastery, TOMORROW, keepOrder))).toContain(lastOne.id)
  })

  it('opens the next level rather than repeating a fresh question', () => {
    const levelOne = questionsAtLevel(1, 10)
    const mastery = recordAnswer(newMastery(), levelOne[0]!, true, TODAY)

    const chosen = ids(prepareQuestions([...levelOne, ...questionsAtLevel(2, 5)], mastery, TODAY, keepOrder))

    expect(chosen).not.toContain('n1-1')
    expect(chosen).toContain('n2-1')
  })

  it('falls back on fresh questions to complete the ten', () => {
    const bank = questionsAtLevel(1, 10)
    const mastery = recordAnswer(newMastery(), bank[0]!, true, TODAY)

    expect(prepareQuestions(bank, mastery, TODAY, keepOrder)).toHaveLength(10)
  })

  it('shuffles the choices of each question', () => {
    const reverse = <T>(items: readonly T[]): T[] => [...items].reverse()
    const bank = Array.from({ length: 10 }, (_, index) => aQuestion({ id: `q${index}` }))

    const [first] = prepareQuestions(bank, newMastery(), TODAY, reverse)

    expect(first!.choices.map((choice) => choice.correct)).toEqual([false, true])
  })
})
