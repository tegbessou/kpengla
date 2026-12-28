import { describe, expect, it } from 'vitest'
import type { Aircraft } from '../../src/domain/aircraft'
import { isRight, shownValue, type Calculation, type CalculationKind } from '../../src/domain/calculation'
import type { Draw } from '../../src/domain/radioConditions'
import { AIRCRAFT } from '../../src/infrastructure/aircraft'
import { navigationCalculations } from '../../src/infrastructure/calculations/navigationCalculations'

const SLOWEST: Aircraft = { name: 'Lent', cruiseSpeed: 60, consumption: 10 }
const FASTEST: Aircraft = { name: 'Rapide', cruiseSpeed: 200, consumption: 80 }
const EVERY_AIRCRAFT = [...AIRCRAFT, SLOWEST, FASTEST]

function repeatableDraw(): Draw {
  let seed = 1
  return (options) => {
    seed = (seed * 48271) % 2147483647
    return options[seed % options.length]!
  }
}

const draw = repeatableDraw()
const keepOrder = <T>(items: readonly T[]) => [...items]
const manyCalculations = EVERY_AIRCRAFT.flatMap((aircraft) =>
  Array.from({ length: 200 }, () => navigationCalculations(aircraft, draw, keepOrder)).flatMap((series) =>
    series.map((calculation) => ({ aircraft, calculation })),
  ),
)

function numbersIn(text: string): number[] {
  return [...text.matchAll(/\d+(?:,\d+)?/g)].map(([figures]) => Number(figures.replace(',', '.')))
}

function ofKind(kind: CalculationKind) {
  return manyCalculations.filter(({ calculation }) => calculation.kind === kind)
}

function shorten(calculation: Calculation) {
  return { statement: calculation.statement, asked: calculation.asked }
}

// Facteur de base arrondi à 0,05 près, comme de tête.
function mentalBaseFactor({ cruiseSpeed }: Aircraft): number {
  return Math.round(60 / cruiseSpeed / 0.05) * 0.05
}

const MENTAL_SINES: Readonly<Record<number, number>> = { 30: 0.5, 45: 0.7, 60: 0.9, 90: 1 }

describe('Navigation calculations', () => {
  it('asks ten calculations of every kind, and ends with a diversion', () => {
    const series = navigationCalculations(AIRCRAFT[0]!, draw, keepOrder)

    expect(series).toHaveLength(10)
    expect(new Set(series.map(({ kind }) => kind)).size).toBe(6)
    expect(series.at(-1)!.kind).toBe('diversion')
  })

  it('always reminds the formulas and explains the method', () => {
    const silent = manyCalculations.filter(({ calculation }) => !calculation.formulas.length || !calculation.method.length)

    expect(silent).toEqual([])
  })

  it('never asks for an absurd value', () => {
    const absurd = manyCalculations
      .flatMap(({ calculation }) => calculation.asked)
      .filter(({ expected }) => !Number.isFinite(expected) || expected <= 0 || expected > 360)

    expect(absurd).toEqual([])
  })

  it('ends its method on the very figures it expects', () => {
    const contradicting = manyCalculations.filter(({ calculation }) => {
      const figures = numbersIn(calculation.method.join(' '))
      return calculation.asked.some((asked) => !figures.includes(Number(shownValue(asked).replace(',', '.'))))
    })

    expect(contradicting.map(({ calculation }) => shorten(calculation))).toEqual([])
  })

  it('keeps the first part within a plausible wind', () => {
    const implausible = ofKind('estimate').filter(({ calculation }) => {
      const [, planned, taken] = numbersIn(calculation.statement)
      return taken! / planned! < 0.7 || taken! / planned! > 1.35
    })

    expect(implausible.map(({ calculation }) => shorten(calculation))).toEqual([])
  })

  it('accepts the time found with the base factor', () => {
    const refused = ofKind('leg-time').filter(({ aircraft, calculation }) => {
      const [distance] = numbersIn(calculation.statement)
      return !isRight(calculation.asked[0]!, Math.round(distance! * mentalBaseFactor(aircraft)))
    })

    expect(refused.map(({ calculation }) => shorten(calculation))).toEqual([])
  })

  it('accepts the time found from the ground speed', () => {
    const refused = ofKind('ground-speed').filter(({ aircraft, calculation }) => {
      const [distance, wind] = numbersIn(calculation.statement)
      const sign = calculation.statement.includes('de face') ? -1 : 1
      return !isRight(calculation.asked[0]!, Math.round((distance! * 60) / (aircraft.cruiseSpeed + sign * wind!)))
    })

    expect(refused.map(({ calculation }) => shorten(calculation))).toEqual([])
  })

  it('accepts the drift and the heading found with the greatest drift', () => {
    const refused = ofKind('drift').filter(({ aircraft, calculation }) => {
      const [route, windFrom, wind] = numbersIn(calculation.statement)
      const fromTheRight = (windFrom! - route! + 360) % 360
      const angle = Math.min(fromTheRight, 360 - fromTheRight)
      const drift = Math.round(wind! * mentalBaseFactor(aircraft) * MENTAL_SINES[angle]!)
      const heading = fromTheRight < 180 ? route! + drift : route! - drift
      return !isRight(calculation.asked[0]!, drift) || !isRight(calculation.asked[1]!, heading)
    })

    expect(refused.map(({ calculation }) => shorten(calculation))).toEqual([])
  })

  it('accepts the exact drift given by trigonometry', () => {
    const refused = ofKind('drift').filter(({ aircraft, calculation }) => {
      const [route, windFrom, wind] = numbersIn(calculation.statement)
      const crosswind = wind! * Math.sin(((windFrom! - route!) * Math.PI) / 180)
      const drift = (Math.asin(crosswind / aircraft.cruiseSpeed) * 180) / Math.PI
      return !isRight(calculation.asked[0]!, Math.abs(drift)) || !isRight(calculation.asked[1]!, route! + drift)
    })

    expect(refused.map(({ calculation }) => shorten(calculation))).toEqual([])
  })

  it('accepts the exact diversion time, ground speed lost to the crosswind included', () => {
    const refused = ofKind('diversion').filter(({ aircraft, calculation }) => {
      const [distance, , , wind] = numbersIn(calculation.statement)
      return !isRight(calculation.asked[1]!, (distance! * 60) / Math.sqrt(aircraft.cruiseSpeed ** 2 - wind! ** 2))
    })

    expect(refused.map(({ calculation }) => shorten(calculation))).toEqual([])
  })

  it('accepts the time left found in proportion of the first part', () => {
    const refused = ofKind('estimate').filter(({ calculation }) => {
      const [flown, , taken, left] = numbersIn(calculation.statement)
      return !isRight(calculation.asked[0]!, Math.round((taken! * left!) / flown!))
    })

    expect(refused.map(({ calculation }) => shorten(calculation))).toEqual([])
  })

  it('never lets the first part be flown in no time, nor on time', () => {
    const useless = ofKind('estimate').filter(({ calculation }) => {
      const [, planned, taken] = numbersIn(calculation.statement)
      return taken! < 2 || taken === planned
    })

    expect(useless).toEqual([])
  })

  it('accepts the fuel left found from the burn, and says when the reserve is at risk', () => {
    const refused = ofKind('fuel').filter(({ aircraft, calculation }) => {
      const [onBoard, minutes] = numbersIn(calculation.statement)
      const left = Math.round(onBoard! - (minutes! * aircraft.consumption) / 60)
      const reserve = Math.round(aircraft.consumption / 2)
      const warned = calculation.method.join(' ').includes('entameriez')
      return !isRight(calculation.asked[0]!, left) || !isRight(calculation.asked[1]!, reserve) || warned !== left < reserve
    })

    expect(refused.map(({ calculation }) => shorten(calculation))).toEqual([])
  })

  it('accepts a diversion worked out step by step', () => {
    const refused = ofKind('diversion').filter(({ aircraft, calculation }) => {
      const [distance, route, windFrom, wind] = numbersIn(calculation.statement)
      const drift = Math.round(wind! * mentalBaseFactor(aircraft))
      const fromTheRight = (windFrom! - route! + 360) % 360 < 180
      const minutes = Math.round(distance! * mentalBaseFactor(aircraft))
      const given = [fromTheRight ? route! + drift : route! - drift, minutes, Math.round((minutes * aircraft.consumption) / 60)]
      return calculation.asked.some((asked, index) => !isRight(asked, given[index]))
    })

    expect(refused.map(({ calculation }) => shorten(calculation))).toEqual([])
  })
})
