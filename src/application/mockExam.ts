import type { Shuffle } from '../domain/briefing'
import { beginExam, choose, deadlineOf, isRight, isTimeUp, resultOf, submit, type Exam } from '../domain/exam'
import { examReadiness, isExamOpen, prepareExam } from '../domain/examBriefing'
import { reviewAnswer } from '../domain/mastery'
import type { Question, Subject } from '../domain/question'
import type { Progress } from './revision'

export function startExam(
  bank: readonly Question[],
  subject: Subject,
  progress: Progress,
  on: Date,
  shuffle: Shuffle,
): Progress {
  if (progress.ongoingExam) throw new Error('An exam is already under way')
  if (!isExamOpen(examReadiness(bank, subject, progress.mastery, on))) throw new Error('The exam is still locked')

  const questions = prepareExam(bank, subject, progress.mastery, shuffle)

  return { ...progress, ongoingExam: beginExam(subject, questions, on) }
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
  const examRecord = { subject: exam.subject, takenAt: exam.startedAt, score, asked: exam.questions.length, passed }

  return { exam, progress: { ...progress, mastery, exams: [...progress.exams, examRecord], ongoingExam: undefined } }
}

function ongoingExamOf(progress: Progress): Exam {
  if (!progress.ongoingExam) throw new Error('No exam is under way')

  return progress.ongoingExam
}
