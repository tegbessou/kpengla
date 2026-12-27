import { describe, expect, it } from 'vitest'
import { spoken, written } from '../../src/domain/phrase'
import { ARRIVAL_EVENTS, RUNWAYS, type RadioConditions } from '../../src/domain/radioConditions'
import type { ReadbackKind } from '../../src/domain/radioFlight'
import { leVersoudFlight } from '../../src/infrastructure/radio/leVersoudFlight'

const CONDITIONS: Omit<RadioConditions, 'runway' | 'arrivalEvent'> = {
  registration: 'F-GXYZ',
  information: 'B',
  wind: { direction: 40, speed: 8 },
  qnh: 1013,
  squawk: '4521',
  cruiseAltitude: 4500,
}

const everyFlight = RUNWAYS.flatMap((runway) =>
  ARRIVAL_EVENTS.map((arrivalEvent) => ({ ...CONDITIONS, runway, arrivalEvent })),
)

// SERA.8015 e) 1) : éléments toujours répétés.
const ALWAYS_READ_BACK: readonly (readonly [RegExp, ReadbackKind])[] = [
  [/piste \d\d/i, 'runway'],
  [/QNH/, 'qnh'],
  [/\d{3}\.\d{3}/, 'frequency'],
  [/transpondeur \d{4}/i, 'squawk'],
  [/autorisé/i, 'clearance'],
  [/maintenez avant/i, 'holding'],
]

describe.each(everyFlight)('Le Versoud flight, runway $runway, $arrivalEvent', (conditions) => {
  const { exchanges } = leVersoudFlight(conditions)

  it('gives every exchange its own id', () => {
    expect(new Set(exchanges.map((exchange) => exchange.id)).size).toBe(exchanges.length)
  })

  it.each(exchanges)('$id says every item it asks for', ({ reply, items }) => {
    const said = written(reply).toLowerCase()

    expect(items.filter((item) => !said.includes(item.said.toLowerCase()))).toEqual([])
  })

  it.each(exchanges.filter((exchange) => exchange.heard))('$id asks for every mandatory readback', ({ heard, items }) => {
    const message = written(heard!)
    const mandatory = ALWAYS_READ_BACK.filter(([pattern]) => pattern.test(message)).map(([, kind]) => kind)

    expect(items.map((item) => item.kind)).toEqual(expect.arrayContaining(mandatory))
  })

  it.each(exchanges)('$id leaves no figure for the voice to guess', ({ heard, reply }) => {
    const aloud = `${heard ? spoken(heard) : ''} ${spoken(reply)}`

    expect(aloud).not.toMatch(/\d{3}\.\d{3}|\b\d\d\b|QNH \d|F-[A-Z]/)
  })

  it('never says « décollage » before the take-off clearance', () => {
    const clearance = exchanges.findIndex((exchange) => exchange.id === 'take-off')
    const before = exchanges.slice(0, clearance).map(({ heard, reply }) => `${heard ? written(heard) : ''} ${written(reply)}`)

    expect(before.join(' ')).not.toMatch(/décollage/i)
  })
})

describe('Le Versoud flight', () => {
  function textOf(conditions: RadioConditions): string {
    return leVersoudFlight(conditions)
      .exchanges.map(({ heard, reply }) => `${heard ? written(heard) : ''} ${written(reply)}`)
      .join(' ')
  }

  it('uses the circuit north-west of the runway, whichever way it is flown', () => {
    expect(textOf({ ...CONDITIONS, runway: '04', arrivalEvent: 'none' })).toContain('main gauche')
    expect(textOf({ ...CONDITIONS, runway: '22', arrivalEvent: 'none' })).toContain('main droite')
  })

  it('makes the pilot go around only when the event calls for it', () => {
    expect(textOf({ ...CONDITIONS, runway: '04', arrivalEvent: 'go-around' })).toMatch(/remets les gaz/i)
    expect(textOf({ ...CONDITIONS, runway: '04', arrivalEvent: 'none' })).not.toMatch(/remets les gaz/i)
  })

  it('turns base after an extended downwind only when the tower says so', () => {
    const ids = leVersoudFlight({ ...CONDITIONS, runway: '04', arrivalEvent: 'extended-downwind' }).exchanges.map(
      (exchange) => exchange.id,
    )

    expect(ids.slice(ids.indexOf('extended-downwind'))).toEqual([
      'extended-downwind',
      'turn-base',
      'landing',
      'to-ground',
      'taxi-in',
      'taxi-to-parking',
    ])
  })

  it('calls the tower before the radio mandatory zone, not over its reporting point', () => {
    const { exchanges } = leVersoudFlight({ ...CONDITIONS, runway: '22', arrivalEvent: 'none' })
    const returnCall = exchanges.find((exchange) => exchange.id === 'tower-return-call')

    expect(written(returnCall!.reply)).toContain('proche du point SW')
  })

  it('speaks the callsign with the radio alphabet', () => {
    const [, firstCall] = leVersoudFlight({ ...CONDITIONS, runway: '04', arrivalEvent: 'none' }).exchanges

    expect(spoken(firstCall!.reply)).toContain('Foxtrot Golf X-ray Yankee Zulu')
  })
})
