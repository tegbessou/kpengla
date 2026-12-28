import { describe, expect, it } from 'vitest'
import { spoken, written } from '../../src/domain/phrase'
import { ARRIVAL_EVENTS, RUNWAYS, type RadioConditions } from '../../src/domain/radioConditions'
import { leVersoudFlight } from '../../src/infrastructure/radio/leVersoudFlight'
import { figuresLeftToTheVoice, itemsNeverSaid, mandatoryReadbacksLeftOut } from './radioRules'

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

describe.each(everyFlight)('Le Versoud flight, runway $runway, $arrivalEvent', (conditions) => {
  const { exchanges } = leVersoudFlight(conditions)

  it('gives every exchange its own id', () => {
    expect(new Set(exchanges.map((exchange) => exchange.id)).size).toBe(exchanges.length)
  })

  it.each(exchanges)('$id says every item it asks for', (exchange) => {
    expect(itemsNeverSaid(exchange)).toEqual([])
  })

  it.each(exchanges.filter((exchange) => exchange.heard))('$id asks for every mandatory readback', (exchange) => {
    expect(mandatoryReadbacksLeftOut(exchange)).toEqual([])
  })

  it.each(exchanges)('$id leaves no figure for the voice to guess', (exchange) => {
    expect(figuresLeftToTheVoice(exchange)).toEqual([])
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

  it('cruises above Grenoble on a flight level', () => {
    expect(textOf({ ...CONDITIONS, runway: '22', cruiseAltitude: 6500, arrivalEvent: 'none' })).toContain('niveau de vol 065')
  })

  it('speaks the callsign with the radio alphabet', () => {
    const [, firstCall] = leVersoudFlight({ ...CONDITIONS, runway: '04', arrivalEvent: 'none' }).exchanges

    expect(spoken(firstCall!.reply)).toContain('Foxtrot Golf X-ray Yankee Zulu')
  })
})
