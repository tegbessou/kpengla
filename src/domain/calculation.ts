export type CalculationKind = 'leg-time' | 'ground-speed' | 'drift' | 'estimate' | 'fuel' | 'diversion'

export type Unit = 'min' | '°' | 'L'

export interface AskedValue {
  readonly label: string
  readonly unit: Unit
  readonly expected: number
  readonly tolerance: number
}

export interface Calculation {
  readonly kind: CalculationKind
  readonly statement: string
  readonly asked: readonly AskedValue[]
  readonly formulas: readonly string[]
  readonly method: readonly string[]
}

export type GivenValue = number | undefined

export interface CalculationAnswer {
  readonly calculation: Calculation
  readonly given: readonly GivenValue[]
  readonly seconds: number
}

export interface CalculationSeries {
  readonly calculations: readonly Calculation[]
  readonly answers: readonly CalculationAnswer[]
}

export interface MissedKind {
  readonly kind: CalculationKind
  readonly missed: number
  readonly asked: number
}

export function isRight({ unit, expected, tolerance }: AskedValue, given: GivenValue): boolean {
  if (given === undefined) return false

  const gap = Math.abs(given - expected)
  const shortestGap = unit === '°' ? Math.min(gap, Math.abs(360 - gap)) : gap

  return shortestGap <= tolerance
}

export function shownValue({ unit, expected }: AskedValue): string {
  const step = unit === 'L' ? 0.5 : 1

  return (Math.round(expected / step) * step).toLocaleString('fr-FR')
}

export function isAnsweredRight({ calculation, given }: CalculationAnswer): boolean {
  return calculation.asked.every((asked, index) => isRight(asked, given[index]))
}

export function startSeries(calculations: readonly Calculation[]): CalculationSeries {
  if (calculations.length === 0) throw new Error('A series needs at least one calculation')

  return { calculations, answers: [] }
}

export function currentCalculation(series: CalculationSeries): Calculation | undefined {
  return series.calculations[series.answers.length]
}

export function isSeriesOver(series: CalculationSeries): boolean {
  return currentCalculation(series) === undefined
}

export function submitAnswer(
  series: CalculationSeries,
  given: readonly GivenValue[],
  seconds: number,
): CalculationSeries {
  const calculation = currentCalculation(series)
  if (!calculation) throw new Error('This series is over')

  return { ...series, answers: [...series.answers, { calculation, given, seconds }] }
}

export function rightCalculations(series: CalculationSeries): number {
  return series.answers.filter(isAnsweredRight).length
}

export function missedKinds(series: CalculationSeries): MissedKind[] {
  const missedAnswers = series.answers.filter((answer) => !isAnsweredRight(answer))
  const kinds = new Set(missedAnswers.map((answer) => answer.calculation.kind))

  return [...kinds]
    .map((kind) => ({ kind, missed: countOf(kind, missedAnswers), asked: countOf(kind, series.answers) }))
    .sort((one, other) => other.missed - one.missed)
}

export function averageSeconds(series: CalculationSeries): number {
  const total = series.answers.reduce((sum, answer) => sum + answer.seconds, 0)

  return Math.round(total / series.answers.length)
}

function countOf(kind: CalculationKind, answers: readonly CalculationAnswer[]): number {
  return answers.filter((answer) => answer.calculation.kind === kind).length
}
