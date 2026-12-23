import { describe, expect, it } from 'vitest'
import { answerExam, handInExam, startExam } from '../../src/application/mockExam'
import { newProgress, type Progress } from '../../src/application/revision'
import { isDue, levelOf, recordAnswer } from '../../src/domain/mastery'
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
    expect(() => startExam(questionBank, newProgress(), NOW, keepOrder)).toThrow()
  })

  it('keeps the exam under way in the progress', () => {
    const progress = answerExam(startExam(questionBank, readyForExam(), NOW, keepOrder), 0, 1, NOW)

    expect(progress.ongoingExam?.answers[0]).toBe(1)
  })

  it('does not start a second exam over the first', () => {
    const progress = startExam(questionBank, readyForExam(), NOW, keepOrder)

    expect(() => startExam(questionBank, progress, NOW, keepOrder)).toThrow()
  })

  it('records the result, brings mistakes back and leaves levels alone', () => {
    const before = startExam(questionBank, readyForExam(), NOW, keepOrder)
    const { progress, exam } = handInExam(before, LATER)
    const missed = exam.questions[0]!

    expect(progress.ongoingExam).toBeUndefined()
    expect(progress.exams).toEqual([{ takenAt: NOW.toISOString(), score: 0, passed: false }])
    expect(isDue(progress.mastery, missed.id, LATER)).toBe(true)
    expect(levelOf(progress.mastery, missed.theme)).toBe(levelOf(before.mastery, missed.theme))
    expect(progress.logbook).toEqual(before.logbook)
  })
})
