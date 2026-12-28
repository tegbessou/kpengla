import { describe, expect, it } from 'vitest'
import {
  beginNavigation,
  completeStep,
  currentStep,
  isNavigationOver,
  stepsToReview,
  successesIn,
  type NavigationStep,
} from '../../src/domain/navigationFlight'

function aStep(id: string, phase: NavigationStep['phase'] = 'flight'): NavigationStep {
  return { id, phase, title: id, type: 'decision', decision: { situation: '', options: [], lesson: '' } }
}

const PLAN = { title: 'Le Versoud → Valence', language: 'fr' as const, warning: '' }

describe('Navigation flight', () => {
  it('goes through every step, then ends', () => {
    const flight = beginNavigation({ ...PLAN, steps: [aStep('heading', 'preparation'), aStep('take-off')] })
    const airborne = completeStep(flight, true)

    expect(currentStep(flight)?.id).toBe('heading')
    expect(currentStep(airborne)?.id).toBe('take-off')
    expect(isNavigationOver(completeStep(airborne, true))).toBe(true)
  })

  it('refuses an empty plan, or a step once over', () => {
    const over = completeStep(beginNavigation({ ...PLAN, steps: [aStep('heading')] }), true)

    expect(() => beginNavigation({ ...PLAN, steps: [] })).toThrow()
    expect(() => completeStep(over, true)).toThrow()
  })

  it('tells what went well in each phase, and what to review', () => {
    const steps = [aStep('heading', 'preparation'), aStep('fuel', 'preparation'), aStep('take-off')]
    const prepared = completeStep(completeStep(beginNavigation({ ...PLAN, steps }), true), false, ['Trajet : 13 L'])
    const flight = completeStep(prepared, true)

    expect(successesIn(flight, 'preparation')).toEqual({ succeeded: 1, total: 2 })
    expect(successesIn(flight, 'flight')).toEqual({ succeeded: 1, total: 1 })
    expect(stepsToReview(flight)).toEqual([{ step: steps[1], mistakes: ['Trajet : 13 L'] }])
  })
})
