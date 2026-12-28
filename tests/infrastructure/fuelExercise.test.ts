import { describe, expect, it } from 'vitest'
import { isRight } from '../../src/domain/calculation'
import type { Draw } from '../../src/domain/radioConditions'
import { FUEL_RATES } from '../../src/infrastructure/fuel/fuelRates'
import { drawFuelExercise, type FuelLineId } from '../../src/infrastructure/fuel/fuelExercise'

function repeatableDraw(): Draw {
  let seed = 1
  return (options) => {
    seed = (seed * 48271) % 2147483647
    return options[seed % options.length]!
  }
}

const draw = repeatableDraw()
const manyExercises = FUEL_RATES.flatMap((rates) =>
  Array.from({ length: 300 }, () => ({ rates, exercise: drawFuelExercise(rates, draw) })),
)

type Drawn = (typeof manyExercises)[number]

function lineOf({ exercise }: Drawn, id: FuelLineId) {
  return exercise.sections.flatMap((section) => section.lines).find((line) => line.id === id)!
}

function minutesIn({ exercise }: Drawn, fact: string): number[] {
  const text = exercise.facts.find((candidate) => candidate.startsWith(fact))!
  return [...text.matchAll(/\d+/g)].map(([figures]) => Number(figures))
}

// Les tirages où la valeur que trouve `blunder` est acceptée à tort.
function fooledBy(id: FuelLineId, blunder: (drawn: Drawn) => number | undefined) {
  return manyExercises
    .filter((drawn) => {
      const mistaken = blunder(drawn)
      return mistaken !== undefined && isRight(lineOf(drawn, id).asked, mistaken)
    })
    .map((drawn) => ({ facts: drawn.exercise.facts, asked: lineOf(drawn, id).asked }))
}

describe('Fuel exercise', () => {
  it('starts with the usual aircraft of the pilot', () => {
    expect(FUEL_RATES[0]).toEqual({ name: 'DR420', cruise: 0.42, holding: 0.33 })
  })

  it('accepts what it expects, with or without rounding each line up', () => {
    const refused = manyExercises.flatMap(({ exercise }) =>
      exercise.sections
        .flatMap((section) => section.lines)
        .filter(({ asked, exact }) => !isRight(asked, asked.expected) || !isRight(asked, exact)),
    )

    expect(refused).toEqual([])
  })

  it('never accepts a line short of more than a glass of fuel', () => {
    const short = manyExercises.flatMap(({ exercise }) =>
      exercise.sections.flatMap((section) => section.lines).filter(({ id, asked, exact }) => {
        const isTotal = ['stage', 'reserves', 'regulatory', 'required'].includes(id)
        return isRight(asked, exact - (isTotal ? 1.3 : 0.3))
      }),
    )

    expect(short).toEqual([])
  })

  it('notices a total that is a few litres too high', () => {
    const generous = manyExercises.flatMap(({ exercise }) =>
      exercise.sections.flatMap((section) => section.lines).filter(({ asked }) => isRight(asked, asked.expected + 3)),
    )

    expect(generous).toEqual([])
  })

  it('is not fooled by the leg without wind', () => {
    expect(fooledBy('leg', (drawn) => Math.ceil(minutesIn(drawn, 'Trajet')[0]! * drawn.rates.cruise))).toEqual([])
  })

  it('is not fooled by the alternative without wind', () => {
    const blunder = (drawn: Drawn) => Math.ceil(minutesIn(drawn, 'Solution alternative')[0]! * drawn.rates.cruise)

    expect(fooledBy('alternative', blunder)).toEqual([])
  })

  it('is not fooled by a final reserve counted at the cruise rate, nor by a day reserve at night', () => {
    const isNight = (drawn: Drawn) => drawn.exercise.facts[0]!.includes('nuit')
    const atCruiseRate = (drawn: Drawn) => Math.ceil((isNight(drawn) ? 45 : 30) * drawn.rates.cruise)
    const dayReserveAtNight = (drawn: Drawn) => (isNight(drawn) ? Math.ceil(30 * drawn.rates.holding) : undefined)

    expect(fooledBy('final-reserve', atCruiseRate)).toEqual([])
    expect(fooledBy('final-reserve', dayReserveAtNight)).toEqual([])
  })

  it('leads to the same decision whether or not each line was rounded up', () => {
    const debatable = manyExercises.filter((drawn) => {
      const { asked, exact } = lineOf(drawn, 'required')
      const { usable } = drawn.exercise
      return usable >= exact !== usable >= asked.expected
    })

    expect(debatable.map(({ exercise }) => exercise)).toEqual([])
  })

  it('is not fooled by hazards left below thirty minutes with the alternative', () => {
    const blunder = (drawn: Drawn) => {
      const [, alternative] = minutesIn(drawn, 'Solution alternative')
      const [hazards] = minutesIn(drawn, 'Aléas')
      return alternative! + hazards! < 30 ? Math.ceil(hazards! * drawn.rates.cruise) : undefined
    }

    expect(fooledBy('hazards', blunder)).toEqual([])
  })

  it('never puts the usable fuel too close to what is needed', () => {
    const tooClose = manyExercises.filter(({ exercise }) => {
      const required = exercise.sections.at(-1)!.lines.at(-1)!
      return Math.abs(exercise.usable - required.asked.expected) < 2 && exercise.usable !== required.asked.expected
    })

    expect(tooClose).toEqual([])
  })

  it('decides from the whole amount, and says when the flight would only be legal', () => {
    const wrong = manyExercises.filter((drawn) => {
      const { decision, usable } = drawn.exercise
      const required = lineOf(drawn, 'required').asked.expected
      const regulatory = lineOf(drawn, 'regulatory').asked.expected
      const onlyLegal = usable >= regulatory && usable < required
      return decision.mayDepart !== usable >= required || decision.why.includes('minimum réglementaire est atteint') !== onlyLegal
    })
    const outcomes = new Set(manyExercises.map(({ exercise }) => exercise.decision.why.replace(/\d+/g, '').slice(0, 20)))

    expect(wrong.map(({ exercise }) => exercise)).toEqual([])
    expect(outcomes.size).toBe(3)
  })

  it('never sends a supervised student up by night', () => {
    const reckless = manyExercises.filter(({ exercise }) => /nuit/.test(exercise.facts[0]!) && /solo/.test(exercise.facts[0]!))

    expect(reckless).toEqual([])
  })

  it('writes decimals the French way', () => {
    const texts = manyExercises.flatMap(({ exercise }) => [
      ...exercise.facts,
      ...exercise.sections.flatMap((section) => section.lines.map((line) => line.method)),
    ])

    expect(texts.filter((text) => /\d\.\d/.test(text))).toEqual([])
  })
})
