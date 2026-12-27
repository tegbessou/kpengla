export const RUNWAYS = ['04', '22'] as const
export type Runway = (typeof RUNWAYS)[number]

export const ARRIVAL_EVENTS = ['none', 'extended-downwind', 'go-around'] as const
export type ArrivalEvent = (typeof ARRIVAL_EVENTS)[number]

export interface Wind {
  readonly direction: number
  readonly speed: number
}

export interface RadioConditions {
  readonly registration: string
  readonly information: string
  readonly runway: Runway
  readonly wind: Wind
  readonly qnh: number
  readonly squawk: string
  readonly cruiseAltitude: number
  readonly arrivalEvent: ArrivalEvent
}

export type Pick = <T>(options: readonly T[]) => T

const LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']
const LIGHT_AIRCRAFT_SERIES = ['B', 'G', 'H']
const SQUAWKS = ['1463', '2754', '3215', '3647', '4372', '4521', '5236', '6412']
const ANGLES_FROM_RUNWAY = [-40, -30, -20, -10, 0, 10, 20, 30, 40]
const WIND_SPEEDS = [4, 5, 6, 7, 8, 9, 10, 11, 12]
const LOWEST_QNH = 995
const HIGHEST_QNH = 1033
const QNHS = Array.from({ length: HIGHEST_QNH - LOWEST_QNH + 1 }, (_, above) => LOWEST_QNH + above)
const CRUISE_ALTITUDES = [3500, 4500, 5500]

export function drawConditions(pick: Pick): RadioConditions {
  const runway = pick(RUNWAYS)
  const registration = `F-${pick(LIGHT_AIRCRAFT_SERIES)}${pick(LETTERS)}${pick(LETTERS)}${pick(LETTERS)}`

  return {
    registration,
    information: pick(LETTERS),
    runway,
    wind: { direction: Number(runway) * 10 + pick(ANGLES_FROM_RUNWAY), speed: pick(WIND_SPEEDS) },
    qnh: pick(QNHS),
    squawk: pick(SQUAWKS),
    cruiseAltitude: pick(CRUISE_ALTITUDES),
    arrivalEvent: pick(ARRIVAL_EVENTS),
  }
}
