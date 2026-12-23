import { describe, expect, it } from 'vitest'
import { answer, takeOff, type Flight } from '../../src/domain/flight'
import { logFlight, nextLeg, type LogbookEntry } from '../../src/domain/logbook'
import { questionsNumbered } from './fixtures'

const TODAY = new Date('2026-12-21T10:00:00')
const fly = (choice: number, times: number): Flight =>
  Array<number>(times).fill(choice).reduce(answer, takeOff(questionsNumbered(10)))

const landed = fly(0, 10)
const diverted = fly(1, 4)

describe('Logbook', () => {
  it('starts from Grenoble Le Versoud', () => {
    expect(nextLeg([]).from.code).toBe('LFLG')
  })

  it('records a landed flight and leaves from its destination', () => {
    const logbook = logFlight([], landed, TODAY)

    expect(logbook[0]).toMatchObject({ subject: 'air-law', status: 'landed', score: 10, answered: 10, from: 'LFLG' })
    expect(nextLeg(logbook).from.code).toBe(logbook[0]!.to)
  })

  it('records the subject of the flight', () => {
    const overWeather = Array<number>(10).fill(0).reduce(answer, takeOff(questionsNumbered(10, { theme: 'clouds' })))

    expect(logFlight([], overWeather, TODAY)[0]!.subject).toBe('meteorology')
  })

  it('tries the same leg again after a diversion', () => {
    const logbook = logFlight([], diverted, TODAY)

    expect(logbook[0]).toMatchObject({ status: 'diverted', score: 0, answered: 4 })
    expect(nextLeg(logbook)).toEqual(nextLeg([]))
  })

  it('comes back to Le Versoud at the end of the tour', () => {
    let logbook: LogbookEntry[] = logFlight([], landed, TODAY)
    while (nextLeg(logbook).from.code !== 'LFLG') logbook = logFlight(logbook, landed, TODAY)

    expect(logbook.length).toBeGreaterThan(3)
  })

  it('refuses a flight still en route', () => {
    expect(() => logFlight([], takeOff(questionsNumbered(10)), TODAY)).toThrow()
  })
})
