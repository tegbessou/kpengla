import type { Calculation } from './calculation'
import type { FuelExercise } from './fuelExercise'
import type { AircraftRates } from './fuelPlan'
import type { RadioExchange, RadioLanguage } from './radioFlight'

export type NavigationPhase = 'preparation' | 'flight'

export interface DecisionOption {
  readonly text: string
  readonly right: boolean
}

export interface Decision {
  readonly situation: string
  readonly options: readonly DecisionOption[]
  readonly lesson: string
}

export type NavigationStep = {
  readonly id: string
  readonly phase: NavigationPhase
  readonly title: string
} & (
  | { readonly type: 'radio'; readonly exchange: RadioExchange }
  | { readonly type: 'calculation'; readonly calculation: Calculation }
  | { readonly type: 'decision'; readonly decision: Decision }
  | { readonly type: 'fuel'; readonly exercise: FuelExercise; readonly rates: AircraftRates }
)

export interface NavigationPlan {
  readonly title: string
  readonly warning: string
  readonly language: RadioLanguage
  readonly steps: readonly NavigationStep[]
}

export interface StepOutcome {
  readonly succeeded: boolean
  readonly mistakes: readonly string[]
}

export interface NavigationFlight extends NavigationPlan {
  readonly outcomes: readonly StepOutcome[]
}

export interface StepToReview {
  readonly step: NavigationStep
  readonly mistakes: readonly string[]
}

export function beginNavigation(plan: NavigationPlan): NavigationFlight {
  if (plan.steps.length === 0) throw new Error('A navigation needs at least one step')

  return { ...plan, outcomes: [] }
}

export function currentStep(flight: NavigationFlight): NavigationStep | undefined {
  return flight.steps[flight.outcomes.length]
}

export function isNavigationOver(flight: NavigationFlight): boolean {
  return currentStep(flight) === undefined
}

export function completeStep(
  flight: NavigationFlight,
  succeeded: boolean,
  mistakes: readonly string[] = [],
): NavigationFlight {
  if (isNavigationOver(flight)) throw new Error('This navigation is over')

  return { ...flight, outcomes: [...flight.outcomes, { succeeded, mistakes }] }
}

export function successesIn(flight: NavigationFlight, phase: NavigationPhase): { succeeded: number; total: number } {
  const outcomes = flight.outcomes.filter((_, index) => flight.steps[index]!.phase === phase)

  return { succeeded: outcomes.filter((outcome) => outcome.succeeded).length, total: outcomes.length }
}

export function stepsToReview({ steps, outcomes }: NavigationFlight): StepToReview[] {
  return outcomes.flatMap(({ succeeded, mistakes }, index) => (succeeded ? [] : [{ step: steps[index]!, mistakes }]))
}
