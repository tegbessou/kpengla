import type { FleetRepository } from '../application/calculationTraining'
import { canCalculateWith, type Aircraft, type Fleet } from '../domain/aircraft'
import { AIRCRAFT } from './aircraft'

const FLEET_KEY = 'kpengla.fleet'
const PUBLISHED_FLEET: Fleet = { aircraft: AIRCRAFT, chosen: AIRCRAFT[0]!.name }

type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>

interface SavedFleet {
  readonly aircraft?: unknown
  readonly chosen?: unknown
}

export function browserFleetRepository(storage: KeyValueStorage): FleetRepository {
  return {
    load() {
      const saved = storage.getItem(FLEET_KEY)

      return saved === null ? PUBLISHED_FLEET : parseFleet(saved)
    },

    save(fleet) {
      storage.setItem(FLEET_KEY, JSON.stringify(fleet))
    },
  }
}

function parseFleet(saved: string): Fleet {
  try {
    const { aircraft, chosen } = (JSON.parse(saved) ?? {}) as SavedFleet
    const corrected = Array.isArray(aircraft) ? (aircraft as (Aircraft | null)[]) : []
    const known = AIRCRAFT.find(({ name }) => name === chosen)

    return {
      aircraft: AIRCRAFT.map((published) => correctedFigures(published, corrected)),
      chosen: known?.name ?? PUBLISHED_FLEET.chosen,
    }
  } catch {
    return PUBLISHED_FLEET
  }
}

function correctedFigures(published: Aircraft, corrected: readonly (Aircraft | null)[]): Aircraft {
  const found = corrected.find((aircraft) => aircraft?.name === published.name)

  return found && canCalculateWith(found) ? found : published
}
