import { THEMES_OF, type Question, type Subject, type Theme } from './question'

const SHARE_OF_RIGHT_ANSWERS_TO_PASS = 0.75

export interface ExamFormat {
  readonly questions: number
  readonly minutes: number
}

export const EXAM_FORMATS: Readonly<Record<Subject, ExamFormat>> = {
  'air-law': { questions: 20, minutes: 30 },
  'human-performance': { questions: 12, minutes: 18 },
  meteorology: { questions: 20, minutes: 30 },
  communications: { questions: 8, minutes: 12 },
  navigation: { questions: 20, minutes: 50 },
  'principles-of-flight': { questions: 12, minutes: 18 },
  'operational-procedures': { questions: 12, minutes: 18 },
  'performance-and-planning': { questions: 12, minutes: 18 },
  'aircraft-knowledge': { questions: 12, minutes: 18 },
}

export interface Exam {
  readonly subject: Subject
  readonly questions: readonly Question[]
  readonly answers: readonly (number | null)[]
  readonly startedAt: string
  readonly handedIn: boolean
}

export interface ThemeScore {
  readonly theme: Theme
  readonly right: number
  readonly asked: number
}

export interface ExamResult {
  readonly score: number
  readonly passed: boolean
  readonly byTheme: readonly ThemeScore[]
}

export function rightAnswersToPass(subject: Subject): number {
  return Math.ceil(EXAM_FORMATS[subject].questions * SHARE_OF_RIGHT_ANSWERS_TO_PASS)
}

export function beginExam(subject: Subject, questions: readonly Question[], on: Date): Exam {
  const expected = EXAM_FORMATS[subject].questions
  if (questions.length !== expected) {
    throw new Error(`An exam in ${subject} needs ${expected} questions, got ${questions.length}`)
  }

  return { subject, questions, answers: questions.map(() => null), startedAt: on.toISOString(), handedIn: false }
}

export function choose(exam: Exam, questionIndex: number, choiceIndex: number, on: Date): Exam {
  if (exam.handedIn) throw new Error('This exam was handed in')
  if (isTimeUp(exam, on)) throw new Error('The time is up')
  if (!exam.questions[questionIndex]?.choices[choiceIndex]) {
    throw new Error(`No choice ${choiceIndex} for question ${questionIndex}`)
  }

  return { ...exam, answers: exam.answers.with(questionIndex, choiceIndex) }
}

export function submit(exam: Exam): Exam {
  if (exam.handedIn) throw new Error('This exam was already handed in')

  return { ...exam, handedIn: true }
}

export function deadlineOf(exam: Exam): Date {
  return new Date(new Date(exam.startedAt).getTime() + EXAM_FORMATS[exam.subject].minutes * 60_000)
}

export function remainingSeconds(exam: Exam, on: Date): number {
  const secondsToDeadline = Math.ceil((deadlineOf(exam).getTime() - on.getTime()) / 1000)

  return Math.min(EXAM_FORMATS[exam.subject].minutes * 60, Math.max(0, secondsToDeadline))
}

export function isTimeUp(exam: Exam, on: Date): boolean {
  return remainingSeconds(exam, on) === 0
}

export function isRight(exam: Exam, questionIndex: number): boolean {
  const chosen = exam.answers[questionIndex] ?? null
  if (chosen === null) return false

  return exam.questions[questionIndex]?.choices[chosen]?.correct ?? false
}

export function resultOf(exam: Exam): ExamResult {
  if (!exam.handedIn) throw new Error('This exam is still under way')

  const byTheme = THEMES_OF[exam.subject]
    .map((theme) => scoreOn(exam, theme))
    .filter((themeScore) => themeScore.asked > 0)
  const score = byTheme.reduce((total, themeScore) => total + themeScore.right, 0)

  return { score, passed: score >= rightAnswersToPass(exam.subject), byTheme }
}

function scoreOn(exam: Exam, theme: Theme): ThemeScore {
  const asked = exam.questions.filter((question) => question.theme === theme).length
  const right = exam.questions.filter((question, index) => question.theme === theme && isRight(exam, index)).length

  return { theme, right, asked }
}
