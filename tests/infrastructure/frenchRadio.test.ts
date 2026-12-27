import { describe, expect, it } from 'vitest'
import { digits, frequency, qnh, shortCallsign } from '../../src/infrastructure/radio/frenchRadio'

// Exemples de SERA.14035 et de SERA.14050.
describe('French radio', () => {
  it('spells figures one by one', () => {
    expect(digits('27').spoken).toBe('deux sept')
  })

  it.each([
    ['118.000', 'unité unité huit décimale zéro'],
    ['118.005', 'unité unité huit décimale zéro zéro cinq'],
    ['118.100', 'unité unité huit décimale unité'],
  ])('says channel %s', (channel, expected) => {
    expect(frequency(channel).spoken).toBe(expected)
  })

  it.each([
    [1009, 'QNH unité zéro zéro neuf'],
    [1000, 'QNH mille'],
    [993, 'QNH neuf neuf trois'],
  ])('says altimeter setting %i', (setting, expected) => {
    expect(qnh(setting).spoken).toBe(expected)
  })

  it('shortens a callsign to its first and last two letters', () => {
    expect(shortCallsign('F-GXYZ')).toEqual({ written: 'F-YZ', spoken: 'Foxtrot Yankee Zulu' })
  })
})
