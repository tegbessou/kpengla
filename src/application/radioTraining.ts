import { startRadioFlight, type RadioFlight, type RadioScenario } from '../domain/radioFlight'
import type { Progress } from './revision'

export function beginRadioFlight(progress: Progress, scenario: RadioScenario): RadioFlight {
  if (progress.ongoingExam) throw new Error('No radio training while an exam is under way')

  return startRadioFlight(scenario)
}
