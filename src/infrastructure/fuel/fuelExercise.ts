import type { AskedValue } from '../../domain/calculation'
import type { FuelExercise, FuelLine, FuelLineId, FuelSection } from '../../domain/fuelExercise'
import {
  ALTERNATIVE_AND_HAZARDS_MINUTES,
  fuelPlanOf,
  mayDepart,
  type AircraftRates,
  type FuelAmount,
  type FuelNeed,
  type FuelPlan,
  type PlannedFlight,
} from '../../domain/fuelPlan'
import type { Draw } from '../../domain/radioConditions'

const LEG_MINUTES = [30, 35, 40, 45, 50, 55, 60, 70, 80]
const ALTERNATIVE_MINUTES = [12, 15, 20, 25]
const WIND_DELAYS = [3, 4, 5, 6, 8, 10, 12, 15]
const LIGHTEST_WIND = 0.1
const STRONGEST_WIND = 0.25
const HAZARD_MINUTES = [5, 10, 15, 20]
const SMALLEST_RISE_WORTH_SEEING = 5
const CHOSEN_EXTRA_MINUTES = [15, 20, 30]
const HIGHEST_ABOVE_A_LINE = 1
const HIGHEST_ABOVE_A_TOTAL = 2
// Les décimaux du calcul flottant ne doivent pas refuser le compte exact.
const FLOATING_NOISE = 1e-6

export function drawFuelExercise(rates: AircraftRates, draw: Draw): FuelExercise {
  const pilot = draw(['supervised-solo', 'supervised-solo', 'licensed'] as const)

  return fuelExerciseFor(
    { legWithoutWind: draw(LEG_MINUTES), alternativeWithoutWind: draw(ALTERNATIVE_MINUTES), airfields: draw([1, 1, 2]), pilot },
    rates,
    draw,
  )
}

export interface KnownFlight extends Pick<PlannedFlight, 'airfields' | 'pilot'> {
  readonly legWithoutWind: number
  readonly alternativeWithoutWind: number
}

export function fuelExerciseFor(
  { legWithoutWind, alternativeWithoutWind, airfields, pilot }: KnownFlight,
  rates: AircraftRates,
  draw: Draw,
): FuelExercise {
  const alternativeMinutes = alternativeWithoutWind + draw(windDelaysOver(alternativeWithoutWind))
  const flight: PlannedFlight = {
    legMinutes: legWithoutWind + draw(windDelaysOver(legWithoutWind)),
    airfields,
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
      flight.airfields === 1 ? 'Terrains : un seul, la destination' : 'Terrains : deux, un posé-décollé en route compté dans la même branche, puis la destination',
      `Solution alternative : ${alternativeWithoutWind} min sans vent, ${flight.alternativeMinutes} min avec le vent prévu`,
      `Aléas : ${flight.hazardMinutes} min estimées, pour la météo et l’attente`,
      ...(pilot === 'licensed' ? [`Supplément : vous choisissez ${flight.extraMinutes} min`] : []),
    ],
    sections: sectionsOf(plan, flight),
    usable,
    decision: { mayDepart: mayDepart(plan, usable), why: reasonFor(plan, usable) },
  }
}

function windDelaysOver(minutes: number): number[] {
  return WIND_DELAYS.filter((delay) => delay >= minutes * LIGHTEST_WIND && delay <= minutes * STRONGEST_WIND)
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
        lineOf('joining', 'Intégration', plan.joining, '10 min au minimum par terrain, forfait d’aéroclub, en croisière'),
        totalOf('stage', 'Total étape (a)', plan.stage, 'Trajet + intégration', [plan.leg, plan.joining]),
      ],
    },
    {
      title: 'Réserves',
      lines: [
        lineOf('alternative', 'Solution alternative (1)', plan.alternative, 'De la décision à l’atterrissage, avec le vent, en croisière'),
        lineOf('hazards', 'Aléas (2)', plan.hazards, '(1) + (2) = 30 min au minimum, règle d’aéroclub, en croisière', hazardsNote(plan, flight)),
        lineOf('final-reserve', 'Réserve finale', plan.finalReserve, 'Jour 30 min, nuit 45 min, à la consommation d’attente. Tour de piste de jour, terrain toujours en vue : 10 min en croisière, cas absent de cet exercice'),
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
        totalOf('regulatory', 'Minimum réglementaire', plan.regulatory, '(a) + (b). C’est le nom donné par la fiche, règles d’aéroclub comprises', [plan.stage, plan.reserves]),
        lineOf('extra', 'Supplément (c)', plan.extra, 'Solo supervisé : 30 min au minimum, règle d’aéroclub. Breveté : au choix. En croisière'),
        totalOf('required', 'Total nécessaire', plan.required, '(a) + (b) + (c). Sur la fiche, vous inscrivez le carburant utilisable présent, qui doit atteindre ce total', [plan.regulatory, plan.extra]),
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
    ...acceptedFor(label, need, HIGHEST_ABOVE_A_LINE),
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
    ...acceptedFor(label, total, HIGHEST_ABOVE_A_TOTAL),
    method: `${parts.map((part) => part.litres).join(' + ')} = ${total.litres} L.`,
  }
}

function acceptedFor(label: string, { exact, litres }: FuelAmount, above: number): Pick<FuelLine, 'asked' | 'accepted'> {
  const asked: AskedValue = { label, unit: 'L', expected: litres, below: litres - exact + FLOATING_NOISE, above }

  return { asked, accepted: `Accepté de ${figures(exact)} à ${litres + above} L.` }
}

function usableAmountsAround({ regulatory, required }: FuelPlan): number[] {
  const onlyLegal = regulatory.litres + 1
  const clearlyShort = [regulatory.litres - 4, onlyLegal].filter((usable) => usable < required.exact - 1)

  return [...clearlyShort, required.litres + 3, required.litres + 6]
}

function reasonFor(plan: FuelPlan, usable: number): string {
  const { regulatory, required } = plan
  if (mayDepart(plan, usable)) {
    return `Vous avez ${usable} L pour ${required.litres} L nécessaires. En vol, surveillez que la réserve finale reste intacte. La météo, la masse et le reste se vérifient à part.`
  }
  if (usable >= regulatory.litres) {
    return `Le minimum de la fiche est atteint, mais pas votre total de ${required.litres} L. Ajoutez du carburant, puis revérifiez la masse et le centrage.`
  }

  return `Il manque ${regulatory.litres - usable} L pour atteindre (a) + (b), le minimum de la fiche. Ajoutez du carburant, puis revérifiez la masse et le centrage. Sinon, renoncez.`
}

function figures(quantity: number): string {
  return quantity.toLocaleString('fr-FR', { maximumFractionDigits: 2 })
}
