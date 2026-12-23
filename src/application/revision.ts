import { prepareQuestions, type Shuffle } from '../domain/briefing'
import { answer, currentQuestion, takeOff, type Flight } from '../domain/flight'
import { logFlight, type LogbookEntry } from '../domain/logbook'
import { newMastery, recordAnswer, type Mastery } from '../domain/mastery'
import type { Exam } from '../domain/exam'
import { questionsOf, type Question, type Subject } from '../domain/question'

export interface Progress {
  readonly mastery: Mastery
  readonly logbook: readonly LogbookEntry[]
  readonly exams: readonly ExamRecord[]
  readonly ongoingExam?: Exam
  readonly subject: Subject
}

export interface ExamRecord {
  readonly subject: Subject
  readonly takenAt: string
  readonly score: number
  readonly asked: number
  readonly passed: boolean
}

export interface ProgressRepository {
  load(): Progress
  save(progress: Progress): void
}

export function newProgress(): Progress {
  return { mastery: newMastery(), logbook: [], exams: [], subject: 'air-law' }
}

export function beginFlight(
  bank: readonly Question[],
  subject: Subject,
  progress: Progress,
  on: Date,
  shuffle: Shuffle,
): Flight {
  if (progress.ongoingExam) throw new Error('No flight while an exam is under way')

  return takeOff(prepareQuestions(questionsOf(bank, subject), progress.mastery, on, shuffle))
}

export function answerQuestion(
  flight: Flight,
  progress: Progress,
  choiceIndex: number,
  on: Date,
): { flight: Flight; progress: Progress } {
  const question = currentQuestion(flight)
  if (!question) throw new Error('This flight is over')

  const flightAfter = answer(flight, choiceIndex)
  const { correct } = flightAfter.answers.at(-1)!
  const mastery = recordAnswer(progress.mastery, question, correct, on)
  const logbook =
    flightAfter.status === 'en-route' ? progress.logbook : logFlight(progress.logbook, flightAfter, on)

  return { flight: flightAfter, progress: { ...progress, mastery, logbook } }
}
