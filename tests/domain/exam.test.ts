import { describe, expect, it } from 'vitest'
import {
  beginExam,
  choose,
  EXAM_FORMATS,
  isTimeUp,
  remainingSeconds,
  resultOf,
  rightAnswersToPass,
  submit,
  type Exam,
} from '../../src/domain/exam'
import { aQuestion, questionsNumbered } from './fixtures'

const START = new Date('2026-12-21T10:00:00')
const minutesLater = (minutes: number) => new Date(START.getTime() + minutes * 60_000)
const RIGHT = 0
const WRONG = 1

function examWith(rightAnswers: number): Exam {
  let exam = beginExam('air-law', questionsNumbered(20), START)
  for (let index = 0; index < 20; index++) exam = choose(exam, index, index < rightAnswers ? RIGHT : WRONG, START)
  return exam
}

describe('Mock exam', () => {
  it('needs exactly twenty questions', () => {
    expect(() => beginExam('air-law', questionsNumbered(19), START)).toThrow()
  })

  it('follows the official format of each subject', () => {
    const total = Object.values(EXAM_FORMATS).reduce(
      (sum, format) => ({ questions: sum.questions + format.questions, minutes: sum.minutes + format.minutes }),
      { questions: 0, minutes: 0 },
    )

    expect(total).toEqual({ questions: 128, minutes: 212 })
    expect(remainingSeconds(beginExam('navigation', questionsNumbered(20), START), START)).toBe(50 * 60)
    expect(() => beginExam('communications', questionsNumbered(20), START)).toThrow()
  })

  it.each([
    ['air-law', 15],
    ['human-performance', 9],
    ['communications', 6],
  ] as const)('asks for 75 percent in %s', (subject, needed) => {
    expect(rightAnswersToPass(subject)).toBe(needed)
  })

  it('passes a twelve question exam with nine right answers', () => {
    let exam = beginExam('human-performance', questionsNumbered(12), START)
    for (let index = 0; index < 9; index++) exam = choose(exam, index, RIGHT, START)

    expect(resultOf(submit(exam))).toMatchObject({ score: 9, passed: true })
  })

  it('lasts thirty minutes', () => {
    const exam = beginExam('air-law', questionsNumbered(20), START)

    expect(remainingSeconds(exam, START)).toBe(1800)
    expect(isTimeUp(exam, minutesLater(29))).toBe(false)
    expect(isTimeUp(exam, minutesLater(30))).toBe(true)
    expect(remainingSeconds(exam, minutesLater(45))).toBe(0)
  })

  it('never shows more than thirty minutes, even if the clock goes back', () => {
    expect(remainingSeconds(beginExam('air-law', questionsNumbered(20), START), minutesLater(-120))).toBe(1800)
  })

  it('lets the candidate change an answer before handing in', () => {
    const exam = choose(choose(beginExam('air-law', questionsNumbered(20), START), 3, WRONG, START), 3, RIGHT, START)

    expect(resultOf(submit(exam)).score).toBe(1)
  })

  it('refuses an answer once the time is up', () => {
    expect(() => choose(beginExam('air-law', questionsNumbered(20), START), 0, RIGHT, minutesLater(30))).toThrow()
  })

  it('refuses an answer once handed in', () => {
    expect(() => choose(submit(examWith(20)), 0, WRONG, START)).toThrow()
  })

  it('refuses a question or a choice that does not exist', () => {
    const exam = beginExam('air-law', questionsNumbered(20), START)

    expect(() => choose(exam, 20, RIGHT, START)).toThrow()
    expect(() => choose(exam, 0, 9, START)).toThrow()
  })

  it('cannot be handed in twice', () => {
    expect(() => submit(submit(examWith(20)))).toThrow()
  })

  it('has no result before it is handed in', () => {
    expect(() => resultOf(examWith(20))).toThrow()
  })

  it.each([
    [15, true],
    [14, false],
  ])('with %i right answers, passed is %s', (rightAnswers, passed) => {
    expect(resultOf(submit(examWith(rightAnswers)))).toMatchObject({ score: rightAnswers, passed })
  })

  it('counts an unanswered question as wrong', () => {
    const result = resultOf(submit(beginExam('air-law', questionsNumbered(20), START)))

    expect(result.score).toBe(0)
    expect(result.passed).toBe(false)
  })

  it('details the score by theme', () => {
    const questions = [...questionsNumbered(12), ...Array.from({ length: 8 }, (_, i) => aQuestion({ id: `a${i}`, theme: 'airspace' }))]
    const exam = choose(beginExam('air-law', questions, START), 12, RIGHT, START)

    expect(resultOf(submit(exam)).byTheme).toEqual([
      { theme: 'traffic', right: 0, asked: 12 },
      { theme: 'airspace', right: 1, asked: 8 },
    ])
  })
})
