import { newProgress, type ExamRecord, type Progress, type ProgressRepository } from '../application/revision'
import type { Exam } from '../domain/exam'
import type { LogbookEntry } from '../domain/logbook'
import { SUBJECTS } from '../domain/question'

const PROGRESS_KEY = 'kpengla.progress'
const UNREADABLE_KEY = 'kpengla.progress.unreadable'

type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>

export function browserProgressRepository(storage: KeyValueStorage): ProgressRepository {
  return {
    load() {
      const saved = storage.getItem(PROGRESS_KEY)
      if (saved === null) return newProgress()

      const progress = parseProgress(saved)
      if (progress) return progress

      storage.setItem(UNREADABLE_KEY, saved)
      return newProgress()
    },

    save(progress) {
      storage.setItem(PROGRESS_KEY, JSON.stringify(progress))
    },
  }
}

type FromFirstVersions<T> = Omit<T, 'subject' | 'asked'> & Partial<T>

interface SavedProgress extends Partial<Omit<Progress, 'exams' | 'ongoingExam' | 'logbook'>> {
  readonly logbook?: readonly FromFirstVersions<LogbookEntry>[]
  readonly exams?: readonly FromFirstVersions<ExamRecord>[]
  readonly ongoingExam?: FromFirstVersions<Exam>
}

const FIRST_SUBJECT = { subject: 'air-law', asked: 20 } as const

function parseProgress(saved: string): Progress | undefined {
  try {
    const candidate = JSON.parse(saved) as SavedProgress | null
    if (!candidate?.mastery?.themes || !candidate.mastery.reviews || !Array.isArray(candidate.logbook)) return undefined

    const { logbook, exams, ongoingExam, subject, ...rest } = candidate
    return {
      ...newProgress(),
      ...rest,
      ...examsOf(exams, ongoingExam),
      logbook: logbook.map((entry) => ({ subject: FIRST_SUBJECT.subject, ...entry })),
      subject: subject && SUBJECTS.includes(subject) ? subject : FIRST_SUBJECT.subject,
    }
  } catch {
    return undefined
  }
}

function examsOf(
  exams: readonly FromFirstVersions<ExamRecord>[] = [],
  ongoingExam?: FromFirstVersions<Exam>,
): Pick<Progress, 'exams' | 'ongoingExam'> {
  const completeExams = exams.map((exam) => ({ ...FIRST_SUBJECT, ...exam }))
  if (!ongoingExam) return { exams: completeExams }

  return { exams: completeExams, ongoingExam: { subject: FIRST_SUBJECT.subject, ...ongoingExam } }
}
