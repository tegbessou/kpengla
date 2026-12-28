import type { AircraftRates } from '../../domain/fuelPlan'

// En litres par minute, valeurs indicatives d’une fiche de devis carburant d’aéroclub. Croisière à 75 % de puissance.
export const FUEL_RATES: readonly AircraftRates[] = [
  { name: 'DR420', cruise: 0.42, holding: 0.33 },
  { name: 'DR435', cruise: 0.35, holding: 0.25 },
  { name: 'DR455', cruise: 0.4, holding: 0.27 },
  { name: 'DR460 et DR480', cruise: 0.63, holding: 0.55 },
]
