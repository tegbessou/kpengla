import { isRight, type AskedValue } from './calculation'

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
  readonly accepted: string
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

export type FilledLines = Readonly<Partial<Record<FuelLineId, number | null>>>

export type DepartureDecision = 'go' | 'stay'

export function isRightLine(line: FuelLine, filled: FilledLines): boolean {
  return isRight(line.asked, filled[line.id] ?? undefined)
}

export function countRightLines({ sections }: FuelExercise, filled: FilledLines): number {
  return sections.flatMap((section) => section.lines).filter((line) => isRightLine(line, filled)).length
}

export function mistakesIn(
  exercise: FuelExercise,
  filled: FilledLines,
  taken: DepartureDecision | undefined,
): string[] {
  const wrongLines = exercise.sections.flatMap((section) => section.lines).filter((line) => !isRightLine(line, filled))
  const lineMistakes = wrongLines.map(({ asked, method }) => `${asked.label} : ${asked.expected} L. ${method}`)

  return isRightDecision(exercise, taken) ? lineMistakes : [...lineMistakes, exercise.decision.why]
}

export function isRightDecision({ decision }: FuelExercise, taken: DepartureDecision | undefined): boolean {
  return taken === (decision.mayDepart ? 'go' : 'stay')
}
