import type { Question } from '../domain/question'
import { aircraftKnowledgeQuestions } from './questions/aircraftKnowledge'
import { airspaceQuestions } from './questions/airspace'
import { communicationsQuestions } from './questions/communications'
import { humanPerformanceQuestions } from './questions/humanPerformance'
import { informationQuestions } from './questions/information'
import { licencesQuestions } from './questions/licences'
import { meteorologyQuestions } from './questions/meteorology'
import { navigationQuestions } from './questions/navigation'
import { operationalProceduresQuestions } from './questions/operationalProcedures'
import { performanceAndPlanningQuestions } from './questions/performanceAndPlanning'
import { principlesOfFlightQuestions } from './questions/principlesOfFlight'
import { proceduresQuestions } from './questions/procedures'
import { safetyQuestions } from './questions/safety'
import { trafficQuestions } from './questions/traffic'

export const questionBank: readonly Question[] = [
  ...trafficQuestions,
  ...airspaceQuestions,
  ...proceduresQuestions,
  ...licencesQuestions,
  ...informationQuestions,
  ...safetyQuestions,
  ...meteorologyQuestions,
  ...humanPerformanceQuestions,
  ...principlesOfFlightQuestions,
  ...aircraftKnowledgeQuestions,
  ...communicationsQuestions,
  ...navigationQuestions,
  ...operationalProceduresQuestions,
  ...performanceAndPlanningQuestions,
]
