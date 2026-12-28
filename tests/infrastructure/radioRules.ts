import { spoken, written } from '../../src/domain/phrase'
import type { RadioExchange, ReadbackKind } from '../../src/domain/radioFlight'

// SERA.8015 e) 1) : éléments toujours répétés.
const ALWAYS_READ_BACK: readonly (readonly [RegExp, ReadbackKind])[] = [
  [/piste \d\d/i, 'runway'],
  [/QNH/, 'qnh'],
  [/\d{3}\.\d{3}/, 'frequency'],
  [/transpondeur \d{4}/i, 'squawk'],
  [/autorisé/i, 'clearance'],
  [/maintenez avant/i, 'holding'],
]

export function itemsNeverSaid({ reply, items }: RadioExchange) {
  const said = written(reply).toLowerCase()

  return items.filter((item) => !said.includes(item.said.toLowerCase()))
}

export function mandatoryReadbacksLeftOut({ heard, items }: RadioExchange): ReadbackKind[] {
  if (!heard) return []

  const asked = items.map((item) => item.kind)
  const mandatory = ALWAYS_READ_BACK.filter(([pattern]) => pattern.test(written(heard))).map(([, kind]) => kind)

  return mandatory.filter((kind) => !asked.includes(kind))
}

export function figuresLeftToTheVoice({ heard, reply }: RadioExchange) {
  return `${heard ? spoken(heard) : ''} ${spoken(reply)}`.match(/\d{3}\.\d{3}|\b\d\d\b|QNH \d|F-[A-Z]/g) ?? []
}
