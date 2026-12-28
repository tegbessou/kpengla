import { describe, expect, it } from 'vitest'
import { beginFuelPlan } from '../../src/application/fuelPlanTraining'
import { newProgress } from '../../src/application/revision'
import { beginExam } from '../../src/domain/exam'
import type { FuelExercise } from '../../src/domain/fuelExercise'
import { questionsNumbered } from '../domain/fixtures'

const EXERCISE: FuelExercise = { facts: [], sections: [], usable: 40, decision: { mayDepart: false, why: '' } }

describe('Fuel plan training', () => {
  it('starts when no exam is under way', () => {
    expect(beginFuelPlan(newProgress(), EXERCISE)).toBe(EXERCISE)
  })

  it('waits for the end of an exam under way', () => {
    const sitting = { ...newProgress(), ongoingExam: beginExam('communications', questionsNumbered(8), new Date()) }

    expect(() => beginFuelPlan(sitting, EXERCISE)).toThrow()
  })
})
