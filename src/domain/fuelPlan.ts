const JOINING_MINUTES = 10
export const ALTERNATIVE_AND_HAZARDS_MINUTES = 30
const SUPERVISED_SOLO_EXTRA_MINUTES = 30
const DAY_RESERVE_MINUTES = 30
const NIGHT_RESERVE_MINUTES = 45

export interface FuelRates {
  readonly cruise: number
  readonly holding: number
}

export interface AircraftRates extends FuelRates {
  readonly name: string
}

export interface PlannedFlight {
  readonly legMinutes: number
  readonly airfields: number
  readonly alternativeMinutes: number
  readonly hazardMinutes: number
  readonly byNight: boolean
  readonly pilot: 'supervised-solo' | 'licensed'
  readonly extraMinutes: number
}

export interface FuelAmount {
  readonly exact: number
  readonly litres: number
}

export interface FuelNeed extends FuelAmount {
  readonly minutes: number
  readonly rate: number
}

export interface FuelPlan {
  readonly leg: FuelNeed
  readonly joining: FuelNeed
  readonly stage: FuelAmount
  readonly alternative: FuelNeed
  readonly hazards: FuelNeed
  readonly finalReserve: FuelNeed
  readonly reserves: FuelAmount
  readonly regulatory: FuelAmount
  readonly extra: FuelNeed
  readonly required: FuelAmount
}

export function fuelPlanOf(flight: PlannedFlight, { cruise, holding }: FuelRates): FuelPlan {
  const leg = needOf(flight.legMinutes, cruise)
  const joining = needOf(flight.airfields * JOINING_MINUTES, cruise)
  const stage = sumOf(leg, joining)

  const alternative = needOf(flight.alternativeMinutes, cruise)
  const hazards = needOf(hazardMinutesOf(flight), cruise)
  const finalReserve = needOf(flight.byNight ? NIGHT_RESERVE_MINUTES : DAY_RESERVE_MINUTES, holding)
  const reserves = sumOf(alternative, hazards, finalReserve)

  const regulatory = sumOf(stage, reserves)
  const extra = needOf(extraMinutesOf(flight), cruise)
  const required = sumOf(regulatory, extra)

  return { leg, joining, stage, alternative, hazards, finalReserve, reserves, regulatory, extra, required }
}

export function mayDepart(plan: FuelPlan, usableLitres: number): boolean {
  return usableLitres >= plan.required.litres
}

function hazardMinutesOf({ alternativeMinutes, hazardMinutes }: PlannedFlight): number {
  return Math.max(hazardMinutes, ALTERNATIVE_AND_HAZARDS_MINUTES - alternativeMinutes)
}

function extraMinutesOf({ pilot, extraMinutes }: PlannedFlight): number {
  return pilot === 'supervised-solo' ? Math.max(extraMinutes, SUPERVISED_SOLO_EXTRA_MINUTES) : extraMinutes
}

function needOf(minutes: number, rate: number): FuelNeed {
  const exact = minutes * rate

  // Les décimaux du calcul flottant ne doivent pas ajouter un litre.
  return { minutes, rate, exact, litres: Math.ceil(exact - 1e-9) }
}

function sumOf(...amounts: readonly FuelAmount[]): FuelAmount {
  return {
    exact: amounts.reduce((total, amount) => total + amount.exact, 0),
    litres: amounts.reduce((total, amount) => total + amount.litres, 0),
  }
}
