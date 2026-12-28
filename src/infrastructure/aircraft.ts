import type { Aircraft } from '../domain/aircraft'

// 120 et 180 : fiche Robin des 120A et 180LR, à 75 % de puissance et 8 000 ft.
// https://www.robin-aircraft.com/wp-content/uploads/2022/12/Perfo-FR.pdf
// 140B : Aéroclub basque, 210 km/h pour deux de ses trois avions. https://www.aeroclub-basque.com/machines
export const AIRCRAFT: readonly Aircraft[] = [
  { name: 'DR400-120', cruiseSpeed: 116, consumption: 25 },
  { name: 'DR400-140B', cruiseSpeed: 113, consumption: 33 },
  { name: 'DR400-180', cruiseSpeed: 138, consumption: 38 },
]
