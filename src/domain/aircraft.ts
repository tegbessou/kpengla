export interface Aircraft {
  readonly name: string
  readonly cruiseSpeed: number
  readonly consumption: number
}

export interface Fleet {
  readonly aircraft: readonly Aircraft[]
  readonly chosen: string
}

export const CRUISE_SPEEDS = { slowest: 60, fastest: 200 } as const
export const CONSUMPTIONS = { lowest: 10, highest: 80 } as const

export function canCalculateWith({ cruiseSpeed, consumption }: Aircraft): boolean {
  return (
    isBetween(cruiseSpeed, CRUISE_SPEEDS.slowest, CRUISE_SPEEDS.fastest) &&
    isBetween(consumption, CONSUMPTIONS.lowest, CONSUMPTIONS.highest)
  )
}

export function chosenAircraft({ aircraft, chosen }: Fleet): Aircraft {
  return aircraft.find(({ name }) => name === chosen) ?? aircraft[0]!
}

function isBetween(value: number, lowest: number, highest: number): boolean {
  return Number.isFinite(value) && value >= lowest && value <= highest
}
