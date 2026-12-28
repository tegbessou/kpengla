import { describe, expect, it } from 'vitest'
import { chosenAircraft } from '../../src/domain/aircraft'
import { AIRCRAFT } from '../../src/infrastructure/aircraft'
import { browserFleetRepository } from '../../src/infrastructure/browserFleetRepository'

function aStorage(saved: Record<string, string> = {}) {
  return {
    getItem: (key: string) => saved[key] ?? null,
    setItem: (key: string, value: string) => void (saved[key] = value),
  }
}

describe('Browser fleet repository', () => {
  it('starts with the published figures, on the DR400-120', () => {
    const fleet = browserFleetRepository(aStorage()).load()

    expect(fleet.aircraft).toEqual(AIRCRAFT)
    expect(chosenAircraft(fleet).name).toBe('DR400-120')
  })

  it('remembers the figures corrected for each aircraft, and the last one flown', () => {
    const repository = browserFleetRepository(aStorage())
    const [first, second, third] = AIRCRAFT
    const corrected = { ...first!, cruiseSpeed: 105, consumption: 24.5 }
    repository.save({ aircraft: [corrected, second!, third!], chosen: third!.name })

    expect(repository.load()).toEqual({ aircraft: [corrected, second, third], chosen: third!.name })
  })

  it.each([
    'pas du JSON',
    'null',
    '{"aircraft":"aucun"}',
    '{"aircraft":[null,{"name":"DR400-120","cruiseSpeed":0,"consumption":25}],"chosen":"Concorde"}',
  ])('falls back on the published figures when it reads %s', (saved) => {
    const fleet = browserFleetRepository(aStorage({ 'kpengla.fleet': saved })).load()

    expect(fleet).toEqual({ aircraft: AIRCRAFT, chosen: 'DR400-120' })
  })
})
