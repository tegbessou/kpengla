import type { Question } from './question'

export const QUESTIONS_PER_FLIGHT = 10
export const FULL_TANK = 4

export type FlightStatus = 'en-route' | 'landed' | 'diverted'

export interface GivenAnswer {
  readonly question: Question
  readonly choiceIndex: number
  readonly correct: boolean
}

export interface Flight {
  readonly questions: readonly Question[]
  readonly answers: readonly GivenAnswer[]
  readonly fuel: number
  readonly status: FlightStatus
}

export function takeOff(questions: readonly Question[]): Flight {
  if (questions.length !== QUESTIONS_PER_FLIGHT) {
    throw new Error(`A flight needs ${QUESTIONS_PER_FLIGHT} questions, got ${questions.length}`)
  }

  return { questions, answers: [], fuel: FULL_TANK, status: 'en-route' }
}

export function currentQuestion(flight: Flight): Question | undefined {
  if (flight.status !== 'en-route') return undefined

  return flight.questions[flight.answers.length]
}

export function answer(flight: Flight, choiceIndex: number): Flight {
  const question = currentQuestion(flight)
  if (!question) throw new Error('This flight is over')

  const choice = question.choices[choiceIndex]
  if (!choice) throw new Error(`Question ${question.id} has no choice ${choiceIndex}`)

  const answers = [...flight.answers, { question, choiceIndex, correct: choice.correct }]
  const fuel = choice.correct ? flight.fuel : flight.fuel - 1

  return { ...flight, answers, fuel, status: statusFor(answers.length, fuel) }
}

export function score(flight: Flight): number {
  return flight.answers.filter((given) => given.correct).length
}

export function mistakes(flight: Flight): Question[] {
  return flight.answers.filter((given) => !given.correct).map((given) => given.question)
}

function statusFor(answered: number, fuel: number): FlightStatus {
  if (fuel === 0) return 'diverted'

  return answered === QUESTIONS_PER_FLIGHT ? 'landed' : 'en-route'
}
