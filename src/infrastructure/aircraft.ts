import type { Aircraft } from '../domain/aircraft'

// 120 et 180 : fiche de performances Robin, à 75 % et 8 000 ft. 140B : Aéroclub basque, 222 km/h en croisière.
export const AIRCRAFT: readonly Aircraft[] = [
  { name: 'DR400-120', cruiseSpeed: 116, consumption: 25 },
  { name: 'DR400-140B', cruiseSpeed: 120, consumption: 33 },
  { name: 'DR400-180', cruiseSpeed: 138, consumption: 38 },
]
