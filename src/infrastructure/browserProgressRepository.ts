import { newProgress, type ExamRecord, type Progress, type ProgressRepository } from '../application/revision'
import type { Exam } from '../domain/exam'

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

type SavedExam<T> = Omit<T, 'subject' | 'asked'> & Partial<T>

interface SavedProgress extends Partial<Omit<Progress, 'exams' | 'ongoingExam'>> {
  readonly exams?: readonly SavedExam<ExamRecord>[]
  readonly ongoingExam?: SavedExam<Exam>
}

const FIRST_SUBJECT = { subject: 'air-law', asked: 20 } as const

function parseProgress(saved: string): Progress | undefined {
  try {
    const candidate = JSON.parse(saved) as SavedProgress | null
    if (!candidate?.mastery?.themes || !candidate.mastery.reviews || !Array.isArray(candidate.logbook)) return undefined

    const { exams, ongoingExam, ...rest } = candidate
    return { ...newProgress(), ...rest, ...examsOf(exams, ongoingExam) }
  } catch {
    return undefined
  }
}

function examsOf(
  exams: readonly SavedExam<ExamRecord>[] = [],
  ongoingExam?: SavedExam<Exam>,
): Pick<Progress, 'exams' | 'ongoingExam'> {
  const completeExams = exams.map((exam) => ({ ...FIRST_SUBJECT, ...exam }))
  if (!ongoingExam) return { exams: completeExams }

  return { exams: completeExams, ongoingExam: { subject: FIRST_SUBJECT.subject, ...ongoingExam } }
}
