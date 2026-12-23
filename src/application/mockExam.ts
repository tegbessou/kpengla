import type { Shuffle } from '../domain/briefing'
import { beginExam, choose, deadlineOf, isRight, isTimeUp, resultOf, submit, type Exam } from '../domain/exam'
import { examReadiness, isExamOpen, prepareExam } from '../domain/examBriefing'
import { reviewAnswer } from '../domain/mastery'
import type { Question } from '../domain/question'
import type { Progress } from './revision'

export function startExam(bank: readonly Question[], progress: Progress, on: Date, shuffle: Shuffle): Progress {
  if (progress.ongoingExam) throw new Error('An exam is already under way')
  if (!isExamOpen(examReadiness(bank, progress.mastery, on))) throw new Error('The exam is still locked')

  return { ...progress, ongoingExam: beginExam(prepareExam(bank, progress.mastery, shuffle), on) }
}

export function answerExam(progress: Progress, questionIndex: number, choiceIndex: number, on: Date): Progress {
  return { ...progress, ongoingExam: choose(ongoingExamOf(progress), questionIndex, choiceIndex, on) }
}

export function isExamOverdue(progress: Progress, on: Date): boolean {
  return progress.ongoingExam !== undefined && isTimeUp(progress.ongoingExam, on)
}

export function handInExam(progress: Progress, on: Date): { progress: Progress; exam: Exam } {
  const exam = submit(ongoingExamOf(progress))
  const { score, passed } = resultOf(exam)
  const finishedOn = on < deadlineOf(exam) ? on : deadlineOf(exam)
  const mastery = exam.questions.reduce(
    (current, question, index) => reviewAnswer(current, question, isRight(exam, index), finishedOn),
    progress.mastery,
  )
  const exams = [...progress.exams, { takenAt: exam.startedAt, score, passed }]

  return { exam, progress: { ...progress, mastery, exams, ongoingExam: undefined } }
}

function ongoingExamOf(progress: Progress): Exam {
  if (!progress.ongoingExam) throw new Error('No exam is under way')

  return progress.ongoingExam
}
