import { isDue, wasSeen, type Mastery } from './mastery'
import type { Question } from './question'

export type Weather = 'unknown' | 'clear' | 'cloudy' | 'overcast'

const CLEAR_FROM = 0.8
const CLOUDY_FROM = 0.5

export function weatherOver(themeQuestions: readonly Question[], mastery: Mastery, on: Date): Weather {
  const seen = themeQuestions.filter((question) => wasSeen(mastery, question.id))
  if (seen.length === 0) return 'unknown'

  const fresh = seen.filter((question) => !isDue(mastery, question.id, on))
  const freshShare = fresh.length / seen.length

  if (freshShare >= CLEAR_FROM) return 'clear'
  if (freshShare >= CLOUDY_FROM) return 'cloudy'
  return 'overcast'
}
