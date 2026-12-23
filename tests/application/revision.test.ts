import { describe, expect, it } from 'vitest'
import { answerQuestion, beginFlight, newProgress } from '../../src/application/revision'
import { questionsNumbered } from '../domain/fixtures'

const TODAY = new Date('2026-12-21T10:00:00')
const keepOrder = <T>(items: readonly T[]): T[] => [...items]
const begin = () => beginFlight(questionsNumbered(10), 'air-law', newProgress(), TODAY, keepOrder)

describe('Revision', () => {
  it('only flies over the chosen subject', () => {
    const weather = questionsNumbered(10, { theme: 'fronts' }).map((q) => ({ ...q, id: `w-${q.id}` }))
    const flight = beginFlight([...questionsNumbered(10), ...weather], 'meteorology', newProgress(), TODAY, keepOrder)

    expect(flight.questions.every((question) => question.theme === 'fronts')).toBe(true)
  })

  it('counts each answer for mastery even when the flight is not finished', () => {
    const { progress } = answerQuestion(begin(), newProgress(), 0, TODAY)

    expect(Object.keys(progress.mastery.reviews)).toEqual(['q1'])
    expect(progress.logbook).toEqual([])
  })

  it('writes the flight in the logbook once it is over', () => {
    let step = { flight: begin(), progress: newProgress() }
    for (let i = 0; i < 10; i++) step = answerQuestion(step.flight, step.progress, 0, TODAY)

    expect(step.flight.status).toBe('landed')
    expect(step.progress.logbook).toHaveLength(1)
  })
})
