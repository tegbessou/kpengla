import type { AskedValue } from '../../domain/calculation'
import {
  ALTERNATIVE_AND_HAZARDS_MINUTES,
  fuelPlanOf,
  mayDepart,
  type FuelAmount,
  type FuelNeed,
  type FuelPlan,
  type PlannedFlight,
} from '../../domain/fuelPlan'
import type { Draw } from '../../domain/radioConditions'
import type { AircraftRates } from './fuelRates'

const LEG_MINUTES = [30, 35, 40, 45, 50, 55, 60, 70, 80]
const LEG_WIND_DELAYS = [5, 10, 15]
const ALTERNATIVE_MINUTES = [8, 10, 15, 20, 25]
const ALTERNATIVE_WIND_DELAYS = [5, 7]
const HAZARD_MINUTES = [5, 10, 15, 20]
const SMALLEST_RISE_WORTH_SEEING = 5
const CHOSEN_EXTRA_MINUTES = [15, 20, 30]
const A_GLASS_OF_FUEL = 0.2

export type FuelLineId =
  | 'leg'
  | 'joining'
  | 'stage'
  | 'alternative'
  | 'hazards'
  | 'final-reserve'
  | 'reserves'
  | 'regulatory'
  | 'extra'
  | 'required'

export interface FuelLine {
  readonly id: FuelLineId
  readonly rule: string
  readonly asked: AskedValue
  readonly exact: number
  readonly method: string
}

export interface FuelSection {
  readonly title: string
  readonly lines: readonly FuelLine[]
}

export interface FuelExercise {
  readonly facts: readonly string[]
  readonly sections: readonly FuelSection[]
  readonly usable: number
  readonly decision: { readonly mayDepart: boolean; readonly why: string }
}

export function drawFuelExercise(rates: AircraftRates, draw: Draw): FuelExercise {
  const legWithoutWind = draw(LEG_MINUTES)
  const alternativeWithoutWind = draw(ALTERNATIVE_MINUTES)
  const alternativeMinutes = alternativeWithoutWind + draw(ALTERNATIVE_WIND_DELAYS)
  const pilot = draw(['supervised-solo', 'supervised-solo', 'licensed'] as const)
  const flight: PlannedFlight = {
    legMinutes: legWithoutWind + draw(LEG_WIND_DELAYS),
    airfields: draw([1, 1, 2]),
    alternativeMinutes,
    hazardMinutes: draw(hazardsBesides(alternativeMinutes)),
    byNight: pilot === 'licensed' && draw([true, false]),
    pilot,
    extraMinutes: pilot === 'licensed' ? draw(CHOSEN_EXTRA_MINUTES) : 0,
  }
  const plan = fuelPlanOf(flight, rates)
  const usable = draw(usableAmountsAround(plan))

  return {
    facts: [
      `Vol de ${flight.byNight ? 'nuit' : 'jour'}, ${pilot === 'licensed' ? 'pilote breveté' : 'en solo supervisé'}`,
      `Trajet : ${legWithoutWind} min sans vent, ${flight.legMinutes} min avec le vent prévu`,
      flight.airfields === 1 ? 'Terrains : un seul, la destination' : 'Terrains : deux, un posé-décollé en route puis la destination',
      `Solution alternative : ${alternativeWithoutWind} min sans vent, ${flight.alternativeMinutes} min avec le vent prévu`,
      `Aléas : ${flight.hazardMinutes} min estimées, pour la météo et l’attente`,
      ...(pilot === 'licensed' ? [`Supplément : vous choisissez ${flight.extraMinutes} min`] : []),
    ],
    sections: sectionsOf(plan, flight),
    usable,
    decision: { mayDepart: mayDepart(plan, usable), why: reasonFor(plan, usable) },
  }
}

function hazardsBesides(alternativeMinutes: number): number[] {
  return HAZARD_MINUTES.filter((hazardMinutes) => {
    const rise = ALTERNATIVE_AND_HAZARDS_MINUTES - alternativeMinutes - hazardMinutes

    return rise <= 0 || rise >= SMALLEST_RISE_WORTH_SEEING
  })
}

function sectionsOf(plan: FuelPlan, flight: PlannedFlight): FuelSection[] {
  return [
    {
      title: 'Consommation d’étape',
      lines: [
        lineOf('leg', 'Trajet', plan.leg, 'Du décollage à la verticale, avec le vent, en croisière'),
        lineOf('joining', 'Intégration', plan.joining, '10 min par terrain, forfait d’aéroclub, en croisière'),
        totalOf('stage', 'Total étape (a)', plan.stage, 'Trajet + intégration', [plan.leg, plan.joining]),
      ],
    },
    {
      title: 'Réserves',
      lines: [
        lineOf('alternative', 'Solution alternative (1)', plan.alternative, 'De la décision à l’atterrissage, avec le vent, en croisière'),
        lineOf('hazards', 'Aléas (2)', plan.hazards, '(1) + (2) = 30 min au minimum, règle d’aéroclub, en croisière', hazardsNote(plan, flight)),
        lineOf('final-reserve', 'Réserve finale', plan.finalReserve, 'Jour 30 min, nuit 45 min, à la consommation d’attente'),
        totalOf('reserves', 'Total réserves (b)', plan.reserves, '(1) + (2) + réserve finale', [
          plan.alternative,
          plan.hazards,
          plan.finalReserve,
        ]),
      ],
    },
    {
      title: 'À embarquer',
      lines: [
        totalOf('regulatory', 'Minimum réglementaire', plan.regulatory, '(a) + (b)', [plan.stage, plan.reserves]),
        lineOf('extra', 'Supplément (c)', plan.extra, 'Solo supervisé : 30 min au minimum, règle d’aéroclub. Breveté : au choix. En croisière'),
        totalOf('required', 'Total nécessaire', plan.required, '(a) + (b) + (c)', [plan.regulatory, plan.extra]),
      ],
    },
  ]
}

function hazardsNote({ alternative, hazards }: FuelPlan, { hazardMinutes }: PlannedFlight): string {
  if (hazards.minutes === hazardMinutes) return ''

  return ` Avec ${alternative.minutes} min de solution alternative, vos ${hazardMinutes} min d’aléas passent à ${hazards.minutes} pour atteindre 30.`
}

function lineOf(id: FuelLineId, label: string, need: FuelNeed, rule: string, note = ''): FuelLine {
  const { minutes, rate, exact, litres } = need
  const product = `${minutes} min × ${figures(rate)} = ${figures(exact)} L`
  const rounding = Math.abs(litres - exact) < 1e-6 ? '' : `, soit ${litres} L au litre supérieur`

  return {
    id,
    rule,
    exact,
    asked: { label, unit: 'L', expected: litres, below: litres - exact + A_GLASS_OF_FUEL, above: 1 },
    method: `${product}${rounding}.${note}`,
  }
}

function totalOf(
  id: FuelLineId,
  label: string,
  total: FuelAmount,
  rule: string,
  parts: readonly FuelAmount[],
): FuelLine {
  return {
    id,
    rule,
    exact: total.exact,
    asked: {
      label,
      unit: 'L',
      expected: total.litres,
      below: total.litres - total.exact + A_GLASS_OF_FUEL,
      above: 2,
    },
    method: `${parts.map((part) => part.litres).join(' + ')} = ${total.litres} L.`,
  }
}

function usableAmountsAround({ regulatory, required }: FuelPlan): number[] {
  const onlyLegal = regulatory.litres + 1
  const clearlyShort = [regulatory.litres - 4, onlyLegal].filter((usable) => usable < required.exact - 1)

  return [...clearlyShort, required.litres, required.litres + 6]
}

function reasonFor(plan: FuelPlan, usable: number): string {
  const { regulatory, required } = plan
  if (mayDepart(plan, usable)) {
    return `Vous avez ${usable} L pour ${required.litres} L nécessaires. En vol, surveillez que la réserve finale reste intacte.`
  }
  if (usable >= regulatory.litres) {
    return `Le minimum réglementaire est atteint, mais pas votre total de ${required.litres} L. Complétez le plein avant de partir.`
  }

  return `Il manque ${regulatory.litres - usable} L pour le seul minimum réglementaire. Complétez le plein, ou renoncez.`
}

function figures(quantity: number): string {
  return quantity.toLocaleString('fr-FR', { maximumFractionDigits: 2 })
}
