import { describe, expect, it } from 'vitest'
import { drawConditions, type Pick } from '../../src/domain/radioConditions'

const first: Pick = (options) => options[0]!
const last: Pick = (options) => options.at(-1)!

describe('Radio conditions', () => {
  it('changes the callsign from one flight to the next', () => {
    expect(drawConditions(first).registration).not.toBe(drawConditions(last).registration)
  })

  it('draws a French registration of five letters', () => {
    expect(drawConditions(last).registration).toMatch(/^F-[A-Z]{4}$/)
  })

  it.each([first, last])('puts the runway in service into the wind', (pick) => {
    const { runway, wind } = drawConditions(pick)
    const runwayHeading = Number(runway) * 10

    expect(Math.abs(wind.direction - runwayHeading)).toBeLessThanOrEqual(40)
  })

  it('never draws a distress, radio failure, hijack or standard VFR code', () => {
    const drawn: string[] = []
    drawConditions((options) => {
      drawn.push(...options.map(String))
      return options[0]!
    })

    expect(drawn).toEqual(expect.not.arrayContaining(['7700', '7600', '7500', '7000']))
  })
})
