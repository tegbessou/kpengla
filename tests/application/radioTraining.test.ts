import { describe, expect, it } from 'vitest'
import { beginRadioFlight } from '../../src/application/radioTraining'
import { newProgress } from '../../src/application/revision'
import { beginExam } from '../../src/domain/exam'
import { phrase } from '../../src/domain/phrase'
import type { RadioScenario } from '../../src/domain/radioFlight'
import { questionsNumbered } from '../domain/fixtures'

const SCENARIO: RadioScenario = {
  language: 'fr',
  exchanges: [{ id: 'taxi', situation: 'Au parking.', reply: phrase`Demande roulage`, items: [], note: '' }],
}

describe('Radio training', () => {
  it('starts when no exam is under way', () => {
    expect(beginRadioFlight(newProgress(), SCENARIO).replies).toEqual([])
  })

  it('waits for the end of an exam under way', () => {
    const sitting = { ...newProgress(), ongoingExam: beginExam('communications', questionsNumbered(8), new Date()) }

    expect(() => beginRadioFlight(sitting, SCENARIO)).toThrow()
  })
})
