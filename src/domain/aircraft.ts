export interface Aircraft {
  readonly name: string
  readonly cruiseSpeed: number
  readonly consumption: number
}

export const CRUISE_SPEEDS = { slowest: 60, fastest: 200 } as const
export const CONSUMPTIONS = { lowest: 10, highest: 80 } as const

export function canCalculateWith({ cruiseSpeed, consumption }: Aircraft): boolean {
  return (
    isBetween(cruiseSpeed, CRUISE_SPEEDS.slowest, CRUISE_SPEEDS.fastest) &&
    isBetween(consumption, CONSUMPTIONS.lowest, CONSUMPTIONS.highest)
  )
}

function isBetween(value: number, lowest: number, highest: number): boolean {
  return Number.isFinite(value) && value >= lowest && value <= highest
}
