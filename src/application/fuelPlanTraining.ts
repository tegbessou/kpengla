import type { FuelExercise } from '../domain/fuelExercise'
import type { Progress } from './revision'

export function beginFuelPlan(progress: Progress, exercise: FuelExercise): FuelExercise {
  if (progress.ongoingExam) throw new Error('No fuel plan training while an exam is under way')

  return exercise
}
