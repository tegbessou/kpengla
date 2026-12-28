import { describe, expect, it } from 'vitest'
import type { Aircraft } from '../../src/domain/aircraft'
import { isRight } from '../../src/domain/calculation'
import type { NavigationStep } from '../../src/domain/navigationFlight'
import { written } from '../../src/domain/phrase'
import type { Draw } from '../../src/domain/radioConditions'
import { AIRCRAFT } from '../../src/infrastructure/aircraft'
import { FUEL_RATES, ratesOf } from '../../src/infrastructure/fuel/fuelRates'
import { valenceNavigation } from '../../src/infrastructure/navigation/valenceNavigation'
import { figuresLeftToTheVoice, itemsNeverSaid, mandatoryReadbacksLeftOut } from './radioRules'

function repeatableDraw(): Draw {
  let seed = 1
  return (options) => {
    if (options.length === 0) throw new Error('Nothing to draw')
    seed = (seed * 48271) % 2147483647
    return options[seed % options.length]!
  }
}

const draw = repeatableDraw()
const keepOrder = <T>(items: readonly T[]) => [...items]

function navigationWith(aircraft: Aircraft) {
  return valenceNavigation(aircraft, draw, keepOrder)
}

const navigations = Array.from({ length: 400 }, () => navigationWith(AIRCRAFT[0]!))
const steps = navigations.flatMap((navigation) => navigation.steps)

function ofType<Type extends NavigationStep['type']>(type: Type) {
  return steps.filter((step): step is Extract<NavigationStep, { type: Type }> => step.type === type)
}

function textOf(step: NavigationStep): string {
  if (step.type !== 'radio') return ''
  const { heard, reply } = step.exchange
  return `${heard ? written(heard) : ''} ${written(reply)}`
}

describe('Navigation to Valence', () => {
  it('prepares on the ground before flying', () => {
    const phases = navigations[0]!.steps.map((step) => step.phase)

    expect(phases.lastIndexOf('preparation')).toBeLessThan(phases.indexOf('flight'))
  })

  it('gives every step of a flight its own id', () => {
    const repeated = navigations.filter(({ steps }) => new Set(steps.map((step) => step.id)).size !== steps.length)

    expect(repeated).toEqual([])
  })

  it('keeps the radio rules', () => {
    const exchanges = ofType('radio').map((step) => step.exchange)

    expect(exchanges.flatMap(itemsNeverSaid)).toEqual([])
    expect(exchanges.flatMap(mandatoryReadbacksLeftOut)).toEqual([])
    expect(exchanges.flatMap(figuresLeftToTheVoice)).toEqual([])
  })

  it('keeps the same callsign all along', () => {
    const mixed = navigations.filter(({ steps }) => {
      const endings = steps.flatMap((step) => [...textOf(step).matchAll(/F-[A-Z]*([A-Z]{2})\b/g)].map(([, ending]) => ending))
      return new Set(endings).size !== 1
    })

    expect(mixed).toEqual([])
  })

  it('never lets an information service clear anything', () => {
    const cleared = ofType('radio').filter(({ exchange }) => {
      const heard = exchange.heard ? written(exchange.heard) : ''
      return /Valence Information|Lyon Information, bonjour/.test(heard) && /autorisé/i.test(heard)
    })

    expect(cleared).toEqual([])
  })

  it('offers one good decision and explains it', () => {
    const unclear = ofType('decision').filter(
      ({ decision }) => decision.options.filter((option) => option.right).length !== 1 || !decision.lesson,
    )

    expect(unclear).toEqual([])
  })

  it('meets every event sooner or later, and never two arrivals', () => {
    const ids = new Set(steps.map((step) => step.id))
    const lost = navigations.filter(({ steps }) => {
      const met = steps.map((step) => step.id)
      return met.includes('valence-closed') === met.includes('valence-final')
    })

    expect([...ids]).toEqual(expect.arrayContaining(['missed-landmark', 'low-visibility', 'valence-closed', 'valence-final']))
    expect(lost).toEqual([])
  })

  it('accepts the exact heading', () => {
    const wrong = ofType('calculation').filter(({ id, calculation }) => {
      if (id !== 'heading') return false
      const [route, from, speed] = [...calculation.statement.matchAll(/\d+/g)].map(Number)
      const drift = (Math.asin((speed! * Math.sin(((from! - route!) * Math.PI) / 180)) / AIRCRAFT[0]!.cruiseSpeed) * 180) / Math.PI
      return !isRight(calculation.asked[1]!, route! + drift)
    })

    expect(wrong.map((step) => step.type === 'calculation' && step.calculation)).toEqual([])
  })

  it('never gains time against a headwind', () => {
    const impossible = ofType('calculation').filter(({ id, calculation }) => {
      if (id !== 'estimate') return false
      const [, planned, taken] = [...calculation.statement.matchAll(/\d+/g)].map(Number)
      return taken! <= planned!
    })

    expect(impossible).toEqual([])
  })

  it('never lets an uncorrected estimate pass', () => {
    const fooled = ofType('calculation').filter(({ id, calculation }) => {
      if (id !== 'estimate') return false
      const [flown, planned, , left] = [...calculation.statement.matchAll(/\d+/g)].map(Number)
      return isRight(calculation.asked[0]!, Math.round((planned! * left!) / flown!))
    })

    expect(fooled).toEqual([])
  })

  it('plans the fuel at the consumption the pilot entered', () => {
    const thirsty = navigationWith({ name: '', cruiseSpeed: 116, consumption: 40 }).steps.find((step) => step.type === 'fuel')!

    expect(ratesOf(AIRCRAFT[0]!)).toEqual(FUEL_RATES[0])
    expect(thirsty.type === 'fuel' && thirsty.rates.cruise).toBe(0.67)
  })

  it('leaves the way out of Grenoble to the instructor', () => {
    const describingIt = steps.filter((step) => {
      const beforeVoreppe = ['take-off', 'to-lyon'].includes(step.id) && step.type === 'radio'
      return beforeVoreppe && /pieds|ft|niveau de vol/.test(`${step.exchange.situation} ${textOf(step)}`)
    })

    expect(describingIt).toEqual([])
  })

  it('calls Lyon from below its controlled airspace', () => {
    const altitudes = steps
      .filter((step) => step.id === 'lyon-first-call')
      .map((step) => Number(/(\d{4}) pieds/.exec(textOf(step))![1]))

    expect(Math.max(...altitudes)).toBeLessThan(3500)
  })

  it('lands into the wind that blows aloft', () => {
    const contrary = navigations.filter(({ steps }) => {
      const heading = steps.find((step) => step.id === 'heading')!
      const parameters = steps.find((step) => step.id === 'valence-parameters')
      if (heading.type !== 'calculation' || !parameters) return false
      const [, aloft] = [...heading.calculation.statement.matchAll(/\d+/g)].map(Number)
      return /piste 19/.test(textOf(parameters)) !== (aloft! > 90 && aloft! < 270)
    })

    expect(contrary).toEqual([])
  })

  it('does not give the good decision away with a « sans » in the bad ones', () => {
    const wrongOnes = ofType('decision').flatMap(({ decision }) => decision.options.filter((option) => !option.right))

    expect(wrongOnes.filter(({ text }) => /\bsans\b/.test(text))).toEqual([])
  })

  it('suits every aircraft the pilot may enter', () => {
    const speeds = Array.from({ length: 29 }, (_, index) => 60 + index * 5)

    expect(() =>
      speeds.forEach((cruiseSpeed) => {
        for (const consumption of [10, 25.5, 80]) navigationWith({ name: '', cruiseSpeed, consumption })
      }),
    ).not.toThrow()
  })
})
