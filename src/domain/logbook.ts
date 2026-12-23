import { score, type Flight } from './flight'
import { subjectOf, type Subject } from './question'

export interface Airfield {
  readonly code: string
  readonly name: string
}

export interface Leg {
  readonly from: Airfield
  readonly to: Airfield
}

export interface LogbookEntry {
  readonly subject?: Subject
  readonly flownAt: string
  readonly from: string
  readonly to: string
  readonly status: 'landed' | 'diverted'
  readonly score: number
  readonly answered: number
}

export const TOUR: readonly Airfield[] = [
  { code: 'LFLG', name: 'Grenoble Le Versoud' },
  { code: 'LFLB', name: 'Chambéry' },
  { code: 'LFLP', name: 'Annecy' },
  { code: 'LFLY', name: 'Lyon Bron' },
  { code: 'LFLU', name: 'Valence' },
  { code: 'LFNA', name: 'Gap Tallard' },
]

export function nextLeg(logbook: readonly LogbookEntry[]): Leg {
  const legsFlown = logbook.filter((entry) => entry.status === 'landed').length

  return { from: airfieldAt(legsFlown), to: airfieldAt(legsFlown + 1) }
}

export function logFlight(logbook: readonly LogbookEntry[], flight: Flight, on: Date): LogbookEntry[] {
  if (flight.status === 'en-route') throw new Error('Only a finished flight goes into the logbook')

  const leg = nextLeg(logbook)
  const entry: LogbookEntry = {
    subject: subjectOf(flight.questions[0]!.theme),
    flownAt: on.toISOString(),
    from: leg.from.code,
    to: leg.to.code,
    status: flight.status,
    score: score(flight),
    answered: flight.answers.length,
  }

  return [...logbook, entry]
}

function airfieldAt(legsFlown: number): Airfield {
  return TOUR[legsFlown % TOUR.length]!
}
