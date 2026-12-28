import { describe, expect, it } from 'vitest'
import { fuelPlanOf, mayDepart, type PlannedFlight } from '../../src/domain/fuelPlan'

const RATES = { cruise: 0.42, holding: 0.33 }
const SUPERVISED_SOLO: PlannedFlight = {
  legMinutes: 50,
  airfields: 1,
  alternativeMinutes: 15,
  hazardMinutes: 5,
  byNight: false,
  pilot: 'supervised-solo',
  extraMinutes: 0,
}

function planOf(changes: Partial<PlannedFlight> = {}) {
  return fuelPlanOf({ ...SUPERVISED_SOLO, ...changes }, RATES)
}

describe('Fuel plan', () => {
  it('counts the leg and ten minutes for each airfield to join', () => {
    expect(planOf().leg.exact).toBeCloseTo(21)
    expect(planOf().joining.exact).toBeCloseTo(4.2)
    expect(planOf({ airfields: 2 }).joining.exact).toBeCloseTo(8.4)
  })

  it('raises the hazards so that alternative and hazards reach thirty minutes', () => {
    expect(planOf().hazards.minutes).toBe(15)
    expect(planOf({ alternativeMinutes: 25, hazardMinutes: 20 }).hazards.minutes).toBe(20)
    expect(planOf({ alternativeMinutes: 35, hazardMinutes: 10 }).hazards.minutes).toBe(10)
  })

  it('holds the final reserve at the holding rate, longer by night', () => {
    expect(planOf().finalReserve.exact).toBeCloseTo(9.9)
    expect(planOf({ byNight: true, pilot: 'licensed' }).finalReserve.exact).toBeCloseTo(14.85)
  })

  it('imposes thirty more minutes in supervised solo, and leaves a licensed pilot the choice', () => {
    expect(planOf({ extraMinutes: 10 }).extra.minutes).toBe(30)
    expect(planOf({ pilot: 'licensed', extraMinutes: 10 }).extra.minutes).toBe(10)
  })

  it('rounds every line up to the litre, then adds them up', () => {
    const plan = planOf()

    expect([plan.leg, plan.joining, plan.alternative, plan.hazards, plan.finalReserve, plan.extra].map((line) => line.litres)).toEqual(
      [21, 5, 7, 7, 10, 13],
    )
    expect(plan.stage.litres).toBe(26)
    expect(plan.reserves.litres).toBe(24)
    expect(plan.regulatory.litres).toBe(50)
    expect(plan.required.litres).toBe(63)
  })

  it('lets the aircraft go only with the whole amount on board', () => {
    expect(mayDepart(planOf(), 63)).toBe(true)
    expect(mayDepart(planOf(), 55)).toBe(false)
  })
})
