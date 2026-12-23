import { describe, expect, it } from 'vitest'
import { isDue, levelOf, newMastery, recordAnswer, reviewAnswer, type Mastery } from '../../src/domain/mastery'
import { aQuestion } from './fixtures'

const MONDAY = new Date('2026-12-21T10:00:00')
const daysLater = (days: number) => new Date(2026, 11, 21 + days, 8)

function masteryAfter(results: boolean[]): Mastery {
  return results.reduce(
    (mastery, correct, index) => recordAnswer(mastery, aQuestion({ id: `q${index}` }), correct, MONDAY),
    newMastery(),
  )
}

describe('Theme level', () => {
  it('starts at level 1', () => {
    expect(levelOf(newMastery(), 'traffic')).toBe(1)
  })

  it('goes up on four right answers out of the last five', () => {
    expect(levelOf(masteryAfter([true, false, true, true, true]), 'traffic')).toBe(2)
  })

  it('waits for five answers before going up', () => {
    expect(levelOf(masteryAfter([true, true, true, true]), 'traffic')).toBe(1)
  })

  it('only looks at the last five answers', () => {
    expect(levelOf(masteryAfter([false, false, false, true, true, true, true]), 'traffic')).toBe(2)
  })

  it('stays put on three right answers out of five', () => {
    const levelTwo = [true, true, true, true, true]
    expect(levelOf(masteryAfter([...levelTwo, true, true, true, false, false]), 'traffic')).toBe(2)
  })

  it('goes down on two right answers out of five', () => {
    const levelTwo = [true, true, true, true, true]
    expect(levelOf(masteryAfter([...levelTwo, true, true, false, false, false]), 'traffic')).toBe(1)
  })

  it('starts counting afresh after a level change', () => {
    expect(levelOf(masteryAfter(Array(9).fill(true)), 'traffic')).toBe(2)
    expect(levelOf(masteryAfter(Array(10).fill(true)), 'traffic')).toBe(3)
  })

  it('never leaves the range from 1 to 3', () => {
    expect(levelOf(masteryAfter(Array(5).fill(false)), 'traffic')).toBe(1)
    expect(levelOf(masteryAfter(Array(20).fill(true)), 'traffic')).toBe(3)
  })

  it('does not affect other themes', () => {
    expect(levelOf(masteryAfter(Array(5).fill(true)), 'airspace')).toBe(1)
  })
})

describe('Question review', () => {
  const question = aQuestion()

  it('is not due before it was ever seen', () => {
    expect(isDue(newMastery(), question.id, MONDAY)).toBe(false)
  })

  it('comes back the next day after a first right answer', () => {
    const mastery = recordAnswer(newMastery(), question, true, MONDAY)

    expect(isDue(mastery, question.id, MONDAY)).toBe(false)
    expect(isDue(mastery, question.id, daysLater(1))).toBe(true)
  })

  it('spaces out further when remembered on time', () => {
    const once = recordAnswer(newMastery(), question, true, MONDAY)
    const twice = recordAnswer(once, question, true, daysLater(1))

    expect(isDue(twice, question.id, daysLater(3))).toBe(false)
    expect(isDue(twice, question.id, daysLater(4))).toBe(true)
  })

  it('does not space out when answered ahead of time', () => {
    const once = recordAnswer(newMastery(), question, true, MONDAY)
    const twiceTheSameDay = recordAnswer(once, question, true, MONDAY)

    expect(isDue(twiceTheSameDay, question.id, daysLater(1))).toBe(true)
  })

  it('is due at once after a mistake, and starts over', () => {
    const known = recordAnswer(newMastery(), question, true, MONDAY)
    const forgotten = recordAnswer(known, question, false, daysLater(1))
    const recovered = recordAnswer(forgotten, question, true, daysLater(1))

    expect(isDue(forgotten, question.id, daysLater(1))).toBe(true)
    expect(isDue(recovered, question.id, daysLater(2))).toBe(true)
  })
})

describe('Review outside a flight', () => {
  const question = aQuestion()

  it('brings a missed question back without touching the theme level', () => {
    const learnt = masteryAfter(Array(5).fill(true))
    const reviewed = Array(5)
      .fill(false)
      .reduce((mastery: Mastery, correct: boolean) => reviewAnswer(mastery, question, correct, MONDAY), learnt)

    expect(isDue(reviewed, question.id, MONDAY)).toBe(true)
    expect(levelOf(reviewed, 'traffic')).toBe(2)
  })
})
