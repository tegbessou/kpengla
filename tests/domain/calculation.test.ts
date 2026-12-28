import { describe, expect, it } from 'vitest'
import {
  averageSeconds,
  currentCalculation,
  isRight,
  isSeriesOver,
  missedKinds,
  rightCalculations,
  shownValue,
  startSeries,
  submitAnswer,
  type AskedValue,
  type Calculation,
  type CalculationKind,
} from '../../src/domain/calculation'

const TIME: AskedValue = { label: 'Temps', unit: 'min', expected: 20.4, tolerance: 2 }
const HEADING: AskedValue = { label: 'Cap', unit: '°', expected: 359, tolerance: 2 }

function aCalculation(kind: CalculationKind = 'leg-time', asked = [TIME]): Calculation {
  return { kind, statement: 'Combien ?', asked, formulas: [], method: [] }
}

describe('Asked value', () => {
  it.each([
    [19, true],
    [22, true],
    [18, false],
    [23, false],
  ])('answers %i to 20.4 give or take 2: %s', (given, right) => {
    expect(isRight(TIME, given)).toBe(right)
  })

  it('accepts a heading across north', () => {
    expect(isRight(HEADING, 1)).toBe(true)
    expect(isRight(HEADING, 4)).toBe(false)
  })

  it('is shown the way a pilot would say it', () => {
    expect(shownValue(TIME)).toBe('20')
    expect(shownValue({ ...TIME, unit: 'L', expected: 12.5 })).toBe('12,5')
    expect(shownValue({ ...HEADING, expected: 360 })).toBe('360')
  })

  it('refuses a missing answer', () => {
    expect(isRight(TIME, undefined)).toBe(false)
  })
})

describe('Series of calculations', () => {
  it('asks each calculation in turn, then ends', () => {
    const first = aCalculation('leg-time')
    const second = aCalculation('fuel')
    const started = startSeries([first, second])
    const halfway = submitAnswer(started, [20], 30)

    expect(currentCalculation(started)).toBe(first)
    expect(currentCalculation(halfway)).toBe(second)
    expect(isSeriesOver(submitAnswer(halfway, [20], 30))).toBe(true)
  })

  it('refuses an answer once over, and an empty series', () => {
    const over = submitAnswer(startSeries([aCalculation()]), [20], 30)

    expect(() => submitAnswer(over, [20], 30)).toThrow()
    expect(() => startSeries([])).toThrow()
  })

  it('counts a calculation right only when every value is', () => {
    const diversion = aCalculation('diversion', [HEADING, TIME])
    const series = submitAnswer(submitAnswer(startSeries([diversion, diversion]), [359, 20], 30), [359, 40], 30)

    expect(rightCalculations(series)).toBe(1)
  })

  it('names what went wrong, most often first', () => {
    const calculations = [aCalculation('fuel'), aCalculation('drift'), aCalculation('drift'), aCalculation('estimate')]
    const series = [[0], [0], [0], [20]].reduce((all, given) => submitAnswer(all, given, 30), startSeries(calculations))

    expect(missedKinds(series)).toEqual([
      { kind: 'drift', missed: 2, asked: 2 },
      { kind: 'fuel', missed: 1, asked: 1 },
    ])
  })

  it('gives the average time per calculation', () => {
    const series = submitAnswer(submitAnswer(startSeries([aCalculation(), aCalculation()]), [20], 20), [20], 41)

    expect(averageSeconds(series)).toBe(31)
  })
})
