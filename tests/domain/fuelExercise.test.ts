import { describe, expect, it } from 'vitest'
import { countRightLines, isRightDecision, mistakesIn, type FuelExercise, type FuelLine } from '../../src/domain/fuelExercise'

function aLine(id: FuelLine['id'], expected: number): FuelLine {
  return { id, rule: '', exact: expected, accepted: '', method: `${id} expliqué`, asked: { label: id, unit: 'L', expected, below: 0, above: 1 } }
}

const EXERCISE: FuelExercise = {
  facts: [],
  sections: [
    { title: 'Étape', lines: [aLine('leg', 21), aLine('joining', 5)] },
    { title: 'Réserves', lines: [aLine('final-reserve', 10)] },
  ],
  usable: 40,
  decision: { mayDepart: false, why: 'Il manque du carburant.' },
}

describe('Fuel exercise', () => {
  it('counts the right lines, a blank one being wrong', () => {
    expect(countRightLines(EXERCISE, { leg: 21, joining: 8 })).toBe(1)
    expect(countRightLines(EXERCISE, { leg: 22, joining: 5, 'final-reserve': 10 })).toBe(3)
  })

  it('explains every wrong line, then the wrong decision', () => {
    expect(mistakesIn(EXERCISE, { leg: 21, joining: 5, 'final-reserve': 10 }, 'stay')).toEqual([])
    expect(mistakesIn(EXERCISE, { leg: 21, 'final-reserve': 2 }, 'go')).toEqual([
      'joining : 5 L. joining expliqué',
      'final-reserve : 10 L. final-reserve expliqué',
      'Il manque du carburant.',
    ])
  })

  it('judges the decision, no decision being wrong', () => {
    expect(isRightDecision(EXERCISE, 'stay')).toBe(true)
    expect(isRightDecision(EXERCISE, 'go')).toBe(false)
    expect(isRightDecision(EXERCISE, undefined)).toBe(false)
  })
})
