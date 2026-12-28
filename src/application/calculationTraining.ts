import type { Fleet } from '../domain/aircraft'
import { startSeries, type Calculation, type CalculationSeries } from '../domain/calculation'
import type { Progress } from './revision'

export interface FleetRepository {
  load(): Fleet
  save(fleet: Fleet): void
}

export function beginCalculations(progress: Progress, calculations: readonly Calculation[]): CalculationSeries {
  if (progress.ongoingExam) throw new Error('No calculation training while an exam is under way')

  return startSeries(calculations)
}
