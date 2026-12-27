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

export type RadioLanguage = 'fr' | 'en'

export interface RadioExchange {
  readonly id: string
  readonly situation: string
  readonly heard?: Phrase
  readonly reply: Phrase
  readonly items: readonly ReadbackItem[]
  readonly note: string
  readonly writtenDown?: boolean
}

export interface RadioScenario {
  readonly language: RadioLanguage
  readonly exchanges: readonly RadioExchange[]
}

interface AssessedReply {
  readonly exchange: RadioExchange
  readonly forgotten: readonly ReadbackItem[]
}

export interface RadioFlight extends RadioScenario {
  readonly replies: readonly AssessedReply[]
}

export interface ForgottenKind {
  readonly kind: ReadbackKind
  readonly forgotten: number
  readonly expected: number
}

export function startRadioFlight(scenario: RadioScenario): RadioFlight {
  if (scenario.exchanges.length === 0) throw new Error('A radio flight needs at least one exchange')

  return { ...scenario, replies: [] }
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
    .sort((one, other) => shareForgotten(other) - shareForgotten(one))
}

function shareForgotten({ forgotten, expected }: ForgottenKind): number {
  return forgotten / expected
}

function countOf(kind: ReadbackKind, items: readonly ReadbackItem[]): number {
  return items.filter((item) => item.kind === kind).length
}
