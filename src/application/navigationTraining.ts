import { beginNavigation, type NavigationFlight, type NavigationPlan } from '../domain/navigationFlight'
import type { Progress } from './revision'

export function beginNavigationTraining(progress: Progress, plan: NavigationPlan): NavigationFlight {
  if (progress.ongoingExam) throw new Error('No navigation training while an exam is under way')

  return beginNavigation(plan)
}
