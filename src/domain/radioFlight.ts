import type { Phrase } from './phrase'

export type ReadbackKind =
  | 'station'
  | 'callsign'
  | 'aircraft'
  | 'position'
  | 'information'
  | 'intentions'
  | 'runway'
  | 'holding'
  | 'clearance'
  | 'qnh'
  | 'wind'
  | 'frequency'
  | 'squawk'
  | 'report'
  | 'instruction'

export interface ReadbackItem {
  readonly kind: ReadbackKind
  readonly said: string
}

export interface RadioExchange {
  readonly id: string
  readonly situation: string
  readonly heard?: Phrase
  readonly reply: Phrase
  readonly items: readonly ReadbackItem[]
  readonly note: string
}

interface AssessedReply {
  readonly exchange: RadioExchange
  readonly forgotten: readonly ReadbackItem[]
}

export interface RadioFlight {
  readonly exchanges: readonly RadioExchange[]
  readonly replies: readonly AssessedReply[]
}

export interface ForgottenKind {
  readonly kind: ReadbackKind
  readonly forgotten: number
  readonly expected: number
}

export function startRadioFlight(exchanges: readonly RadioExchange[]): RadioFlight {
  if (exchanges.length === 0) throw new Error('A radio flight needs at least one exchange')

  return { exchanges, replies: [] }
}

export function currentExchange(flight: RadioFlight): RadioExchange | undefined {
  return flight.exchanges[flight.replies.length]
}

export function isOver(flight: RadioFlight): boolean {
  return currentExchange(flight) === undefined
}

export function assess(flight: RadioFlight, forgotten: readonly ReadbackItem[]): RadioFlight {
  const exchange = currentExchange(flight)
  if (!exchange) throw new Error('This radio flight is over')

  const unexpected = forgotten.find((item) => !exchange.items.includes(item))
  if (unexpected) throw new Error(`Exchange ${exchange.id} does not expect « ${unexpected.said} »`)

  return { ...flight, replies: [...flight.replies, { exchange, forgotten }] }
}

export function completeReplies(flight: RadioFlight): number {
  return flight.replies.filter((reply) => reply.forgotten.length === 0).length
}

export function forgottenKinds(flight: RadioFlight): ForgottenKind[] {
  const forgottenItems = flight.replies.flatMap((reply) => reply.forgotten)
  const expectedItems = flight.replies.flatMap((reply) => reply.exchange.items)
  const kinds = new Set(forgottenItems.map((item) => item.kind))

  return [...kinds]
    .map((kind) => ({ kind, forgotten: countOf(kind, forgottenItems), expected: countOf(kind, expectedItems) }))
    .sort((one, other) => other.forgotten - one.forgotten)
}

function countOf(kind: ReadbackKind, items: readonly ReadbackItem[]): number {
  return items.filter((item) => item.kind === kind).length
}
