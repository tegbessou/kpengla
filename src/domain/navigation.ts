export function baseFactor(airspeed: number): number {
  return 60 / airspeed
}

export function flightMinutes(distance: number, groundSpeed: number): number {
  return (distance * 60) / groundSpeed
}

export function fuelFor(minutes: number, consumption: number): number {
  return (minutes * consumption) / 60
}

export function greatestDrift(windSpeed: number, airspeed: number): number {
  return windSpeed * baseFactor(airspeed)
}

export function compassRose(angle: number): number {
  const direction = ((angle % 360) + 360) % 360

  return direction === 0 ? 360 : direction
}
