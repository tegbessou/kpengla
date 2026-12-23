import { newProgress, type Progress, type ProgressRepository } from '../application/revision'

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

function parseProgress(saved: string): Progress | undefined {
  try {
    const candidate = JSON.parse(saved) as Partial<Progress> | null
    const isComplete = candidate?.mastery?.themes && candidate.mastery.reviews && Array.isArray(candidate.logbook)

    return isComplete ? { ...newProgress(), ...candidate } : undefined
  } catch {
    return undefined
  }
}
