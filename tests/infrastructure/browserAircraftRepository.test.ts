import { describe, expect, it } from 'vitest'
import { AIRCRAFT } from '../../src/infrastructure/aircraft'
import { browserAircraftRepository } from '../../src/infrastructure/browserAircraftRepository'

function aStorage(saved: Record<string, string> = {}) {
  return {
    getItem: (key: string) => saved[key] ?? null,
    setItem: (key: string, value: string) => void (saved[key] = value),
  }
}

describe('Browser aircraft repository', () => {
  it('starts with the DR400-120', () => {
    expect(browserAircraftRepository(aStorage()).load()).toEqual(AIRCRAFT[0])
    expect(AIRCRAFT[0]!.name).toBe('DR400-120')
  })

  it('remembers the figures the pilot corrected', () => {
    const repository = browserAircraftRepository(aStorage())
    repository.save({ name: 'DR400-120', cruiseSpeed: 105, consumption: 24 })

    expect(repository.load()).toEqual({ name: 'DR400-120', cruiseSpeed: 105, consumption: 24 })
  })

  it.each(['pas du JSON', 'null', '{"cruiseSpeed":"vite"}', '{"cruiseSpeed":0,"consumption":25}'])(
    'falls back on the DR400-120 when it reads %s',
    (saved) => {
      expect(browserAircraftRepository(aStorage({ 'kpengla.aircraft': saved })).load()).toEqual(AIRCRAFT[0])
    },
  )
})
