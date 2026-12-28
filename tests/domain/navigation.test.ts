import { describe, expect, it } from 'vitest'
import { baseFactor, compassRose, flightMinutes, fuelFor, greatestDrift } from '../../src/domain/navigation'

describe('Navigation', () => {
  it('gives the minutes needed per nautical mile', () => {
    expect(baseFactor(100)).toBe(0.6)
  })

  it('gives the time to fly a distance', () => {
    expect(flightMinutes(40, 80)).toBe(30)
  })

  it('gives the fuel burnt in a time', () => {
    expect(fuelFor(15, 24)).toBe(6)
  })

  // Même exemple que la question dead-reckoning-drift-angle.
  it('gives the drift of a full crosswind', () => {
    expect(greatestDrift(20, 100)).toBe(12)
  })

  it.each([
    [367, 7],
    [-3, 357],
    [0, 360],
    [360, 360],
  ])('reads %i° as %i on the compass rose', (angle, direction) => {
    expect(compassRose(angle)).toBe(direction)
  })
})
