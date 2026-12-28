import type { FuelRates } from '../../domain/fuelPlan'

export interface AircraftRates extends FuelRates {
  readonly name: string
}

// En litres par minute, d’après une fiche de devis carburant d’aéroclub.
export const FUEL_RATES: readonly AircraftRates[] = [
  { name: 'DR420', cruise: 0.42, holding: 0.33 },
  { name: 'DR435', cruise: 0.35, holding: 0.25 },
  { name: 'DR455', cruise: 0.4, holding: 0.27 },
  { name: 'DR460 et DR480', cruise: 0.63, holding: 0.55 },
]
