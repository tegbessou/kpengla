import type { Level, Question } from '../../src/domain/question'

export function aQuestion(overrides: Partial<Question> = {}): Question {
  return {
    id: 'q1',
    theme: 'traffic',
    level: 1,
    statement: 'Qui a la priorité ?',
    choices: [
      { text: 'Le planeur', correct: true },
      { text: 'L’avion', correct: false },
    ],
    explanation: 'Le planeur a la priorité.',
    references: ['SERA.3210'],
    ...overrides,
  }
}

export function questionsNumbered(count: number, overrides: Partial<Question> = {}): Question[] {
  return Array.from({ length: count }, (_, index) => aQuestion({ id: `q${index + 1}`, ...overrides }))
}

export function questionsAtLevel(level: Level, count: number): Question[] {
  return Array.from({ length: count }, (_, index) => aQuestion({ id: `n${level}-${index + 1}`, level }))
}
