import { describe, expect, it } from 'vitest'
import { drawConditions, RUNWAYS, type Draw } from '../../src/domain/radioConditions'

const first: Draw = (options) => options[0]!
const last: Draw = (options) => options.at(-1)!

function angleBetween(one: number, other: number): number {
  const gap = Math.abs(one - other) % 360

  return Math.min(gap, 360 - gap)
}

function manyFlights() {
  let seed = 1
  const repeatableDraw: Draw = (options) => {
    seed = (seed * 48271) % 2147483647
    return options[seed % options.length]!
  }

  return Array.from({ length: 500 }, () => drawConditions(repeatableDraw))
}

describe('Radio conditions', () => {
  it('changes the callsign from one flight to the next', () => {
    expect(drawConditions(first).registration).not.toBe(drawConditions(last).registration)
  })

  it('draws a French registration of five letters', () => {
    expect(drawConditions(last).registration).toMatch(/^F-[A-Z]{4}$/)
  })

  it('puts the runway in service into the wind', () => {
    const widestAngle = Math.max(
      ...manyFlights().map(({ runway, wind }) => angleBetween(wind.direction, Number(runway) * 10)),
    )

    expect(widestAngle).toBeLessThanOrEqual(40)
  })

  it('announces a north wind as 360, since 000 means calm', () => {
    expect(drawConditions(first)).toMatchObject({ runway: '04', wind: { direction: 360 } })
  })

  it('cruises at a level that suits the direction of flight and the town below', () => {
    const levels = RUNWAYS.map((runway) => {
      const flights = manyFlights().filter((conditions) => conditions.runway === runway)

      return [...new Set(flights.map((conditions) => conditions.cruiseAltitude))].sort()
    })

    expect(levels).toEqual([[3500, 5500], [6500]])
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
