import type { AircraftRepository } from '../application/calculationTraining'
import { canCalculateWith, type Aircraft } from '../domain/aircraft'
import { AIRCRAFT } from './aircraft'

const AIRCRAFT_KEY = 'kpengla.aircraft'
const USUAL_AIRCRAFT = AIRCRAFT[0]!

type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>

export function browserAircraftRepository(storage: KeyValueStorage): AircraftRepository {
  return {
    load() {
      return parseAircraft(storage.getItem(AIRCRAFT_KEY)) ?? USUAL_AIRCRAFT
    },

    save(aircraft) {
      storage.setItem(AIRCRAFT_KEY, JSON.stringify(aircraft))
    },
  }
}

function parseAircraft(saved: string | null): Aircraft | undefined {
  if (saved === null) return undefined

  try {
    const candidate = JSON.parse(saved) as Aircraft | null
    return candidate && canCalculateWith(candidate) ? candidate : undefined
  } catch {
    return undefined
  }
}
