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

export type Draw = <T>(options: readonly T[]) => T

const LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ']
const LIGHT_AIRCRAFT_SERIES = ['B', 'G', 'H']
const SQUAWKS = ['1463', '2754', '3215', '3647', '4372', '4521', '5236', '6412']
const ANGLES_FROM_RUNWAY = [-40, -30, -20, -10, 0, 10, 20, 30, 40]
const WIND_SPEEDS = [4, 5, 6, 7, 8, 9, 10, 11, 12]
const LOWEST_QNH = 995
const HIGHEST_QNH = 1033
const QNHS = Array.from({ length: HIGHEST_QNH - LOWEST_QNH + 1 }, (_, above) => LOWEST_QNH + above)
// SERA.5005 g) : au-dessus de 3 000 ft sol, le niveau dépend de la route suivie. Au sud-ouest, l’agglomération de
// Grenoble se survole en plus à 1 500 m du sol (arrêté du 10 octobre 1957).
const CRUISE_ALTITUDES: Readonly<Record<Runway, readonly number[]>> = { '04': [3500, 5500], '22': [6500] }

export function drawConditions(draw: Draw): RadioConditions {
  const runway = draw(RUNWAYS)
  const registration = `F-${draw(LIGHT_AIRCRAFT_SERIES)}${draw(LETTERS)}${draw(LETTERS)}${draw(LETTERS)}`

  return {
    registration,
    information: draw(LETTERS),
    runway,
    wind: { direction: windDirection(runway, draw(ANGLES_FROM_RUNWAY)), speed: draw(WIND_SPEEDS) },
    qnh: draw(QNHS),
    squawk: draw(SQUAWKS),
    cruiseAltitude: draw(CRUISE_ALTITUDES[runway]),
    arrivalEvent: draw(ARRIVAL_EVENTS),
  }
}

function windDirection(runway: Runway, angle: number): number {
  const direction = Number(runway) * 10 + angle

  return direction === 0 ? 360 : direction
}
