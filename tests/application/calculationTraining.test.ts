import { describe, expect, it } from 'vitest'
import { beginCalculations } from '../../src/application/calculationTraining'
import { newProgress } from '../../src/application/revision'
import type { Calculation } from '../../src/domain/calculation'
import { beginExam } from '../../src/domain/exam'
import { questionsNumbered } from '../domain/fixtures'

const CALCULATION: Calculation = { kind: 'fuel', statement: 'Combien ?', asked: [], formulas: [], method: [] }

describe('Calculation training', () => {
  it('starts when no exam is under way', () => {
    expect(beginCalculations(newProgress(), [CALCULATION]).answers).toEqual([])
  })

  it('waits for the end of an exam under way', () => {
    const sitting = { ...newProgress(), ongoingExam: beginExam('communications', questionsNumbered(8), new Date()) }

    expect(() => beginCalculations(sitting, [CALCULATION])).toThrow()
  })
})
