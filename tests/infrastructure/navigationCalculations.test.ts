import { describe, expect, it } from 'vitest'
import type { Aircraft } from '../../src/domain/aircraft'
import { isRight, type Calculation, type CalculationKind } from '../../src/domain/calculation'
import type { Draw } from '../../src/domain/radioConditions'
import { AIRCRAFT } from '../../src/infrastructure/aircraft'
import { navigationCalculations } from '../../src/infrastructure/calculations/navigationCalculations'

const EVERY_AIRCRAFT: readonly Aircraft[] = [
  ...AIRCRAFT,
  { name: 'Corrigé', cruiseSpeed: 105, consumption: 25.5 },
  { name: 'Lent', cruiseSpeed: 60, consumption: 10 },
  { name: 'Rapide', cruiseSpeed: 200, consumption: 80 },
]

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

type Drawn = (typeof manyCalculations)[number]

function numbersIn(text: string): number[] {
  return [...text.matchAll(/\d+(?:,\d+)?/g)].map(([figures]) => numberOf(figures))
}

function numberOf(figures: string): number {
  return Number(figures.replace(',', '.'))
}

function ofKind(kind: CalculationKind) {
  return manyCalculations.filter(({ calculation }) => calculation.kind === kind)
}

function shorten({ calculation }: Drawn) {
  return { statement: calculation.statement, asked: calculation.asked, method: calculation.method }
}

// Les réponses que `solve` trouve et que l’exercice refuse.
function refusedBy(kind: CalculationKind, solve: (numbers: number[], drawn: Drawn) => number[]) {
  return ofKind(kind)
    .filter((drawn) => {
      const found = solve(numbersIn(drawn.calculation.statement), drawn)
      return drawn.calculation.asked.some((asked, index) => !isRight(asked, found[index]))
    })
    .map(shorten)
}

// Les tirages où l’erreur que commet `blunder` passe pour juste.
function fooledBy(kind: CalculationKind, blunder: (numbers: number[], drawn: Drawn) => number) {
  return ofKind(kind)
    .filter((drawn) => isRight(drawn.calculation.asked[0]!, blunder(numbersIn(drawn.calculation.statement), drawn)))
    .map(shorten)
}

const OPERATION = /(\d+(?:,\d+)?(?: [×÷+−] \d+(?:,\d+)?)+) [≈=] (\d+(?:,\d+)?)/

function resultOf(line: string): number {
  const [, written] = OPERATION.exec(line)!
  const [first, ...steps] = written!.split(/ (?=[×÷+−])/)

  return steps.reduce((total, step) => {
    const by = numberOf(step.slice(2))
    if (step.startsWith('×')) return total * by
    if (step.startsWith('÷')) return total / by
    return step.startsWith('+') ? total + by : total - by
  }, numberOf(first!))
}

function shownIn(line: string): number {
  return numberOf(OPERATION.exec(line)![2]!)
}

function givesTheResultShown(line: string): boolean {
  const gap = shownIn(line) - resultOf(line)
  if (line.includes('Le vent vient de')) return Math.abs(gap) % 360 === 0

  const decimals = OPERATION.exec(line)![2]!.split(',')[1]?.length ?? 0
  const unit = 10 ** -decimals
  if (line.includes('supérieur') || line.includes('vers le haut')) return gap > -1e-9 && gap < unit

  return Math.abs(gap) <= unit / 2 + 1e-9
}

// Facteur de base arrondi à 0,05 près, comme le conseille le rappel.
function mentalBaseFactor({ cruiseSpeed }: Aircraft): number {
  return Math.round(60 / cruiseSpeed / 0.05) * 0.05
}

function headwindSign({ calculation }: Drawn): number {
  return calculation.statement.includes('de face') ? -1 : 1
}

function isFromTheRight(route: number, windFrom: number): boolean {
  return (windFrom - route + 360) % 360 < 180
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

  it('only expects whole and sensible values', () => {
    const absurd = manyCalculations
      .flatMap(({ calculation }) => calculation.asked)
      .filter(({ expected }) => !Number.isInteger(expected) || expected <= 0 || expected > 360)

    expect(absurd).toEqual([])
  })

  it('accepts the very figures it shows', () => {
    const refused = manyCalculations.filter(({ calculation }) =>
      calculation.asked.some((asked) => !isRight(asked, asked.expected)),
    )

    expect(refused.map(shorten)).toEqual([])
  })

  it('ends its method on the figures it expects', () => {
    const contradicting = manyCalculations.filter(({ calculation }) => {
      const figures = numbersIn(calculation.method.join(' '))
      return calculation.asked.some((asked) => !figures.includes(asked.expected))
    })

    expect(contradicting.map(shorten)).toEqual([])
  })

  it('only writes operations that give the result shown', () => {
    const lines = manyCalculations.flatMap(({ calculation }) => calculation.method).map((line) => line.replaceAll('°', ''))
    const operations = lines.filter((line) => OPERATION.test(line))

    expect([...new Set(operations.filter((line) => !givesTheResultShown(line)))]).toEqual([])
    expect(operations.length).toBeGreaterThan(manyCalculations.length)
  })

  it('only says it rounded up when it did', () => {
    const lines = manyCalculations.flatMap(({ calculation }) => calculation.method)
    const wrong = lines.filter((line) => line.includes('supérieur') && resultOf(line) === shownIn(line))

    expect([...new Set(wrong)]).toEqual([])
  })

  it('writes decimals the French way', () => {
    const lines = manyCalculations.flatMap(({ calculation }) => [calculation.statement, ...calculation.method])

    expect(lines.filter((line) => /\d\.\d/.test(line))).toEqual([])
  })

  describe('time without wind', () => {
    it('accepts the mental base factor', () => {
      expect(refusedBy('leg-time', ([distance], { aircraft }) => [Math.round(distance! * mentalBaseFactor(aircraft))])).toEqual([])
    })
  })

  describe('time with wind', () => {
    it('accepts the ground speed', () => {
      const solve = ([distance, wind]: number[], drawn: Drawn) => [
        Math.round((distance! * 60) / (drawn.aircraft.cruiseSpeed + headwindSign(drawn) * wind!)),
      ]

      expect(refusedBy('ground-speed', solve)).toEqual([])
    })

    it('is not fooled by a forgotten wind, nor by one taken the wrong way', () => {
      const forgotten = ([distance]: number[], { aircraft }: Drawn) => Math.round((distance! * 60) / aircraft.cruiseSpeed)
      const reversed = ([distance, wind]: number[], drawn: Drawn) =>
        Math.round((distance! * 60) / (drawn.aircraft.cruiseSpeed - headwindSign(drawn) * wind!))

      expect(fooledBy('ground-speed', forgotten)).toEqual([])
      expect(fooledBy('ground-speed', reversed)).toEqual([])
    })
  })

  describe('drift', () => {
    it('accepts the greatest drift worked out mentally', () => {
      const solve = ([route, windFrom, wind]: number[], { aircraft }: Drawn) => {
        const angle = Math.min(Math.abs(windFrom! - route!), 360 - Math.abs(windFrom! - route!))
        const drift = Math.round(wind! * mentalBaseFactor(aircraft) * MENTAL_SINES[angle]!)
        return [drift, isFromTheRight(route!, windFrom!) ? route! + drift : route! - drift]
      }

      expect(refusedBy('drift', solve)).toEqual([])
    })

    it('accepts the exact trigonometry', () => {
      const solve = ([route, windFrom, wind]: number[], { aircraft }: Drawn) => {
        const crosswind = wind! * Math.sin(((windFrom! - route!) * Math.PI) / 180)
        const drift = (Math.asin(crosswind / aircraft.cruiseSpeed) * 180) / Math.PI
        return [Math.abs(drift), route! + drift]
      }

      expect(refusedBy('drift', solve)).toEqual([])
    })
  })

  it('never lets a pilot forget the drift', () => {
    const uncorrected = ofKind('drift').filter(({ calculation }) => {
      const [route] = numbersIn(calculation.statement)
      return isRight(calculation.asked[1]!, route!)
    })

    expect(uncorrected.map(shorten)).toEqual([])
  })

  describe('estimate', () => {
    it('accepts the proportion', () => {
      expect(refusedBy('estimate', ([flown, , taken, left]) => [Math.round((taken! * left!) / flown!)])).toEqual([])
    })

    it('is not fooled by the planned time, nor by a delay carried over unchanged', () => {
      const plannedTime = ([flown, planned, , left]: number[]) => Math.round((planned! * left!) / flown!)
      const sameDelay = (numbers: number[]) => plannedTime(numbers) + numbers[2]! - numbers[1]!

      expect(fooledBy('estimate', plannedTime)).toEqual([])
      expect(fooledBy('estimate', sameDelay)).toEqual([])
    })

    it('is not fooled either when the planned time comes from the airspeed', () => {
      const sameDelay = ([, planned, taken, left]: number[], { aircraft }: Drawn) =>
        Math.round((left! * 60) / aircraft.cruiseSpeed) + taken! - planned!

      expect(fooledBy('estimate', sameDelay)).toEqual([])
    })

    // Méthode de la question planning-late-at-checkpoint.
    it('accepts the planned time left, stretched like the first part', () => {
      const solve = ([, planned, taken, left]: number[], { aircraft }: Drawn) => [
        Math.round((Math.round((left! * 60) / aircraft.cruiseSpeed) * taken!) / planned!),
      ]

      expect(refusedBy('estimate', solve)).toEqual([])
    })

    it('stays within a plausible wind', () => {
      const implausible = ofKind('estimate').filter(({ calculation }) => {
        const [, planned, taken] = numbersIn(calculation.statement)
        return taken! / planned! < 0.7 || taken! / planned! > 1.35
      })

      expect(implausible.map(shorten)).toEqual([])
    })
  })

  describe('fuel on arrival', () => {
    it('accepts the burn worked out mentally, and says when the reserve is at risk', () => {
      const solve = ([onBoard, minutes]: number[], { aircraft }: Drawn) => [
        onBoard! - Math.round((minutes! * aircraft.consumption) / 60),
        Math.ceil(aircraft.consumption / 2),
      ]
      const wronglyWarned = ofKind('fuel').filter(({ aircraft, calculation }) => {
        const [onBoard, minutes] = numbersIn(calculation.statement)
        const isAtRisk = onBoard! - (minutes! * aircraft.consumption) / 60 < aircraft.consumption / 2
        return calculation.method.join(' ').includes('entameriez') !== isAtRisk
      })

      expect(refusedBy('fuel', solve)).toEqual([])
      expect(wronglyWarned.map(shorten)).toEqual([])
    })

    it('refuses a reserve below thirty minutes, and more than a litre too many on arrival', () => {
      const imprudent = ofKind('fuel').filter(({ aircraft, calculation }) => {
        const [onBoard, minutes] = numbersIn(calculation.statement)
        const left = onBoard! - (minutes! * aircraft.consumption) / 60
        return isRight(calculation.asked[0]!, left + 1.1) || isRight(calculation.asked[1]!, aircraft.consumption / 2 - 0.1)
      })

      expect(imprudent.map(shorten)).toEqual([])
    })
  })

  describe('diversion', () => {
    it('accepts a diversion worked out step by step, rounded on the safe side', () => {
      const solve = ([distance, route, windFrom, wind]: number[], { aircraft }: Drawn) => {
        const factor = Math.ceil(60 / aircraft.cruiseSpeed / 0.05 - 1e-9) * 0.05
        const drift = Math.round(wind! * mentalBaseFactor(aircraft))
        const minutes = Math.round(distance! * factor)
        const heading = isFromTheRight(route!, windFrom!) ? route! + drift : route! - drift
        return [heading, minutes, Math.ceil((minutes * aircraft.consumption) / 60)]
      }

      expect(refusedBy('diversion', solve)).toEqual([])
    })

    it('expects at least the fuel really burnt', () => {
      const short = ofKind('diversion').filter(({ aircraft, calculation }) => {
        const [distance] = numbersIn(calculation.statement)
        return calculation.asked[2]!.expected < (distance! * aircraft.consumption) / aircraft.cruiseSpeed
      })

      expect(short.map(shorten)).toEqual([])
    })

    it('refuses less fuel than the diversion burns, give or take a glass', () => {
      const imprudent = ofKind('diversion').filter(({ aircraft, calculation }) => {
        const [distance] = numbersIn(calculation.statement)
        return isRight(calculation.asked[2]!, (distance! * aircraft.consumption) / aircraft.cruiseSpeed - 0.3)
      })

      expect(imprudent.map(shorten)).toEqual([])
    })

    it('neglects a crosswind that hardly slows the aircraft down', () => {
      const slowed = ofKind('diversion').filter(({ aircraft, calculation }) => {
        const [distance, , , wind] = numbersIn(calculation.statement)
        return !isRight(calculation.asked[1]!, Math.round((distance! * 60) / Math.sqrt(aircraft.cruiseSpeed ** 2 - wind! ** 2)))
      })

      expect(slowed.map(shorten)).toEqual([])
    })
  })
})
