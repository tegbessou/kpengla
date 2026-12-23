import { describe, expect, it } from 'vitest'
import { newMastery, recordAnswer } from '../../src/domain/mastery'
import { weatherOver } from '../../src/domain/weather'
import { questionsNumbered } from './fixtures'

const TODAY = new Date('2026-12-21T10:00:00')
const TOMORROW = new Date('2026-12-22T10:00:00')

function weatherAfter(results: boolean[], on: Date) {
  const questions = questionsNumbered(10)
  const mastery = results.reduce(
    (current, correct, index) => recordAnswer(current, questions[index]!, correct, TODAY),
    newMastery(),
  )
  return weatherOver(questions, mastery, on)
}

describe('Weather over a theme', () => {
  it('is unknown until a question was seen', () => {
    expect(weatherAfter([], TODAY)).toBe('unknown')
  })

  it('is clear when at least four fifths of the seen questions are fresh', () => {
    expect(weatherAfter([true, true, true, true, false], TODAY)).toBe('clear')
  })

  it('is cloudy when at least half are fresh', () => {
    expect(weatherAfter([true, false], TODAY)).toBe('cloudy')
  })

  it('is overcast below half', () => {
    expect(weatherAfter([true, false, false], TODAY)).toBe('overcast')
  })

  it('degrades when the theme is neglected', () => {
    expect(weatherAfter([true, true, true], TODAY)).toBe('clear')
    expect(weatherAfter([true, true, true], TOMORROW)).toBe('overcast')
  })
})
