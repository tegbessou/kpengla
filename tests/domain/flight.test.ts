import { describe, expect, it } from 'vitest'
import { answer, currentQuestion, mistakes, score, takeOff, type Flight } from '../../src/domain/flight'
import { questionsNumbered } from './fixtures'

const RIGHT = 0
const WRONG = 1

function flightAfter(choices: number[]): Flight {
  return choices.reduce(answer, takeOff(questionsNumbered(10)))
}

describe('Flight', () => {
  it('takes off with a tank that allows three mistakes', () => {
    const flight = takeOff(questionsNumbered(10))

    expect(flight.status).toBe('en-route')
    expect(flight.fuel).toBe(4)
    expect(currentQuestion(flight)?.id).toBe('q1')
  })

  it('refuses to take off without exactly ten questions', () => {
    expect(() => takeOff(questionsNumbered(9))).toThrow()
  })

  it('moves on without burning fuel on a right answer', () => {
    const flight = flightAfter([RIGHT])

    expect(flight.fuel).toBe(4)
    expect(currentQuestion(flight)?.id).toBe('q2')
  })

  it('burns fuel on a wrong answer', () => {
    expect(flightAfter([WRONG]).fuel).toBe(3)
  })

  it('lands after ten questions with three mistakes', () => {
    const flight = flightAfter([WRONG, WRONG, WRONG, ...Array(7).fill(RIGHT)])

    expect(flight.status).toBe('landed')
    expect(score(flight)).toBe(7)
    expect(currentQuestion(flight)).toBeUndefined()
  })

  it('diverts on the fourth mistake', () => {
    const flight = flightAfter([WRONG, WRONG, RIGHT, WRONG, WRONG])

    expect(flight.status).toBe('diverted')
    expect(mistakes(flight).map((question) => question.id)).toEqual(['q1', 'q2', 'q4', 'q5'])
  })

  it('diverts when the fourth mistake falls on the last question', () => {
    const flight = flightAfter([WRONG, WRONG, WRONG, ...Array(6).fill(RIGHT), WRONG])

    expect(flight.status).toBe('diverted')
  })

  it('refuses an answer once the flight is over', () => {
    const diverted = flightAfter([WRONG, WRONG, WRONG, WRONG])

    expect(() => answer(diverted, RIGHT)).toThrow()
  })

  it('refuses a choice that does not exist', () => {
    expect(() => answer(takeOff(questionsNumbered(10)), 7)).toThrow()
  })
})
