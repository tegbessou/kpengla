import { describe, expect, it } from 'vitest'
import { phrase } from '../../src/domain/phrase'
import {
  assess,
  completeReplies,
  currentExchange,
  forgottenKinds,
  isOver,
  startRadioFlight,
  type RadioExchange,
  type RadioScenario,
  type ReadbackItem,
} from '../../src/domain/radioFlight'

const RUNWAY: ReadbackItem = { kind: 'runway', said: 'piste 04' }
const QNH: ReadbackItem = { kind: 'qnh', said: 'QNH 1013' }

function aScenario(...exchanges: RadioExchange[]): RadioScenario {
  return { language: 'fr', exchanges }
}

function anExchange(id: string, items: readonly ReadbackItem[] = [RUNWAY, QNH]): RadioExchange {
  return { id, situation: 'Au parking.', reply: phrase`Piste 04, QNH 1013`, items, note: '' }
}

describe('Radio flight', () => {
  it('plays the exchanges in order', () => {
    const flight = startRadioFlight(aScenario(anExchange('taxi'), anExchange('take-off')))

    expect(currentExchange(flight)?.id).toBe('taxi')
    expect(currentExchange(assess(flight, []))?.id).toBe('take-off')
  })

  it('ends after the last exchange', () => {
    const flight = assess(startRadioFlight(aScenario(anExchange('taxi'))), [])

    expect(isOver(flight)).toBe(true)
    expect(() => assess(flight, [])).toThrow()
  })

  it('refuses to start without any exchange', () => {
    expect(() => startRadioFlight(aScenario())).toThrow()
  })

  it('refuses a forgotten item the exchange does not contain', () => {
    const flight = startRadioFlight(aScenario(anExchange('taxi', [RUNWAY])))

    expect(() => assess(flight, [QNH])).toThrow()
  })

  it('counts the replies where nothing was forgotten', () => {
    const flight = assess(assess(startRadioFlight(aScenario(anExchange('taxi'), anExchange('take-off'))), []), [QNH])

    expect(completeReplies(flight)).toBe(1)
  })

  it('ranks what the pilot forgets by how often it was forgotten when expected', () => {
    const exchanges = [anExchange('taxi'), anExchange('take-off', [RUNWAY]), anExchange('landing', [RUNWAY])]
    const flight = [[QNH], [RUNWAY], [RUNWAY]].reduce(assess, startRadioFlight(aScenario(...exchanges)))

    expect(forgottenKinds(flight)).toEqual([
      { kind: 'qnh', forgotten: 1, expected: 1 },
      { kind: 'runway', forgotten: 2, expected: 3 },
    ])
  })
})
