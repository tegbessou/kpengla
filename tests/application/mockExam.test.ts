import { describe, expect, it } from 'vitest'
import { answerExam, handInExam, isExamOverdue, startExam } from '../../src/application/mockExam'
import { beginFlight, newProgress, type Progress } from '../../src/application/revision'
import { isDue, levelOf, recordAnswer } from '../../src/domain/mastery'
import { questionsOf } from '../../src/domain/question'
import { questionBank } from '../../src/infrastructure/questionBank'

const NOW = new Date('2026-12-21T10:00:00')
const LATER = new Date('2026-12-21T11:00:00')
const keepOrder = <T>(items: readonly T[]): T[] => [...items]

function readyForExam(): Progress {
  const mastery = questionBank.reduce((current, q) => recordAnswer(current, q, true, NOW), newProgress().mastery)
  return { ...newProgress(), mastery }
}

describe('Mock exam session', () => {
  it('refuses to start while the exam is locked', () => {
    expect(() => startExam(questionBank, 'air-law', newProgress(), NOW, keepOrder)).toThrow()
  })

  it('keeps the exam under way in the progress', () => {
    const progress = answerExam(startExam(questionBank, 'air-law', readyForExam(), NOW, keepOrder), 0, 1, NOW)

    expect(progress.ongoingExam?.answers[0]).toBe(1)
  })

  it('can be finished after the lock closes again', () => {
    const started = startExam(questionBank, 'air-law', readyForExam(), NOW, keepOrder)
    const locked = { ...started, mastery: newProgress().mastery }

    expect(answerExam(locked, 0, 1, NOW).ongoingExam?.answers[0]).toBe(1)
  })

  it('keeps aircraft on the ground while an exam is under way', () => {
    const progress = startExam(questionBank, 'air-law', readyForExam(), NOW, keepOrder)

    expect(() => beginFlight(questionBank, 'air-law', progress, NOW, keepOrder)).toThrow()
  })

  it('is overdue once the thirty minutes are gone', () => {
    const progress = startExam(questionBank, 'air-law', readyForExam(), NOW, keepOrder)

    expect(isExamOverdue(newProgress(), LATER)).toBe(false)
    expect(isExamOverdue(progress, NOW)).toBe(false)
    expect(isExamOverdue(progress, LATER)).toBe(true)
  })

  it('does not count right answers as mistakes to review', () => {
    const started = startExam(questionBank, 'air-law', readyForExam(), NOW, keepOrder)
    const question = started.ongoingExam!.questions[0]!
    const rightChoice = question.choices.findIndex((choice) => choice.correct)

    const { progress } = handInExam(answerExam(started, 0, rightChoice, NOW), NOW)

    expect(isDue(progress.mastery, question.id, NOW)).toBe(false)
  })

  it('adds to the previous results', () => {
    const previous = {
      subject: 'air-law',
      takenAt: '2026-12-01T10:00:00.000Z',
      score: 12,
      asked: 20,
      passed: false,
    } as const
    const started = startExam(questionBank, 'air-law', { ...readyForExam(), exams: [previous] }, NOW, keepOrder)

    expect(handInExam(started, NOW).progress.exams).toEqual([previous, expect.objectContaining({ score: 0 })])
  })

  it('dates the review from the end of the exam when it is handed in days later', () => {
    const daysLater = new Date('2026-12-24T10:00:00')
    const { progress, exam } = handInExam(startExam(questionBank, 'air-law', readyForExam(), NOW, keepOrder), daysLater)

    expect(progress.mastery.reviews[exam.questions[0]!.id]).toMatchObject({ dueOn: '2026-12-21', seenOn: '2026-12-21' })
  })

  it('does not start a second exam over the first', () => {
    const progress = startExam(questionBank, 'air-law', readyForExam(), NOW, keepOrder)

    expect(() => startExam(questionBank, 'air-law', progress, NOW, keepOrder)).toThrow()
  })

  it('records the result, brings mistakes back and leaves levels alone', () => {
    const before = startExam(questionBank, 'air-law', readyForExam(), NOW, keepOrder)
    const { progress, exam } = handInExam(before, LATER)
    const missed = exam.questions[0]!

    expect(progress.ongoingExam).toBeUndefined()
    expect(progress.exams).toEqual([
      { subject: 'air-law', takenAt: NOW.toISOString(), score: 0, asked: 20, passed: false },
    ])
    expect(isDue(progress.mastery, missed.id, LATER)).toBe(true)
    expect(levelOf(progress.mastery, missed.theme)).toBe(levelOf(before.mastery, missed.theme))
    expect(progress.logbook).toEqual(before.logbook)
  })

  it('runs a whole meteorology exam under its own rules', () => {
    const weatherOnly = questionsOf(questionBank, 'meteorology')
    const mastery = weatherOnly.reduce((current, q) => recordAnswer(current, q, true, NOW), newProgress().mastery)
    let progress = startExam(questionBank, 'meteorology', { ...newProgress(), mastery }, NOW, keepOrder)
    progress.ongoingExam!.questions.forEach((question, index) => {
      const rightChoice = question.choices.findIndex((choice) => choice.correct)
      progress = answerExam(progress, index, rightChoice, NOW)
    })

    const { progress: after, exam } = handInExam(progress, NOW)

    expect(exam.subject).toBe('meteorology')
    expect(after.exams).toEqual([
      { subject: 'meteorology', takenAt: NOW.toISOString(), score: 20, asked: 20, passed: true },
    ])
  })

  it('keeps meteorology locked when only air law is ready', () => {
    const airLaw = questionsOf(questionBank, 'air-law')
    const mastery = airLaw.reduce((current, q) => recordAnswer(current, q, true, NOW), newProgress().mastery)

    expect(() => startExam(questionBank, 'meteorology', { ...newProgress(), mastery }, NOW, keepOrder)).toThrow()
  })
})
