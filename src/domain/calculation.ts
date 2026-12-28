export type CalculationKind = 'leg-time' | 'ground-speed' | 'drift' | 'estimate' | 'fuel' | 'diversion'

export type Unit = 'min' | '°' | 'L'

export interface AskedValue {
  readonly label: string
  readonly unit: Unit
  readonly expected: number
  readonly below: number
  readonly above: number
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

export function isRight({ unit, expected, below, above }: AskedValue, given: GivenValue): boolean {
  if (given === undefined) return false

  const gap = unit === '°' ? shortestTurn(expected, given) : given - expected

  return gap >= -below && gap <= above
}

export function acceptedRange({ expected, below, above }: AskedValue): { from: number; to: number } {
  return { from: Math.ceil(expected - below), to: Math.floor(expected + above) }
}

export function isEveryValueRight({ asked }: Calculation, given: readonly GivenValue[]): boolean {
  return asked.every((value, index) => isRight(value, given[index]))
}

export function isAnsweredRight({ calculation, given }: CalculationAnswer): boolean {
  return isEveryValueRight(calculation, given)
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

function shortestTurn(from: number, to: number): number {
  return ((to - from + 540) % 360) - 180
}

function countOf(kind: CalculationKind, answers: readonly CalculationAnswer[]): number {
  return answers.filter((answer) => answer.calculation.kind === kind).length
}
