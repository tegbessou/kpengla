import type { Aircraft } from '../domain/aircraft'
import { startSeries, type Calculation, type CalculationSeries } from '../domain/calculation'
import type { Progress } from './revision'

export interface AircraftRepository {
  load(): Aircraft
  save(aircraft: Aircraft): void
}

export function beginCalculations(progress: Progress, calculations: readonly Calculation[]): CalculationSeries {
  if (progress.ongoingExam) throw new Error('No calculation training while an exam is under way')

  return startSeries(calculations)
}
