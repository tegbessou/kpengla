import { describe, expect, it } from 'vitest'
import { beginNavigationTraining } from '../../src/application/navigationTraining'
import { newProgress } from '../../src/application/revision'
import { beginExam } from '../../src/domain/exam'
import type { NavigationPlan } from '../../src/domain/navigationFlight'
import { questionsNumbered } from '../domain/fixtures'

const PLAN: NavigationPlan = {
  title: '',
  warning: '',
  language: 'fr',
  steps: [{ id: 'one', phase: 'flight', title: '', type: 'decision', decision: { situation: '', options: [], lesson: '' } }],
}

describe('Navigation training', () => {
  it('starts when no exam is under way', () => {
    expect(beginNavigationTraining(newProgress(), PLAN).outcomes).toEqual([])
  })

  it('waits for the end of an exam under way', () => {
    const sitting = { ...newProgress(), ongoingExam: beginExam('communications', questionsNumbered(8), new Date()) }

    expect(() => beginNavigationTraining(sitting, PLAN)).toThrow()
  })
})
