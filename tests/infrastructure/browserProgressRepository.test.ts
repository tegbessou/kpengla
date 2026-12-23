import { describe, expect, it } from 'vitest'
import { newProgress } from '../../src/application/revision'
import { beginExam } from '../../src/domain/exam'
import { browserProgressRepository } from '../../src/infrastructure/browserProgressRepository'
import { questionsNumbered } from '../domain/fixtures'

function inMemoryStorage(initial: Record<string, string> = {}) {
  const items = new Map(Object.entries(initial))
  return {
    items,
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
  }
}

describe('Browser progress repository', () => {
  it('starts from scratch when nothing was saved', () => {
    expect(browserProgressRepository(inMemoryStorage()).load()).toEqual(newProgress())
  })

  it('gives back what was saved', () => {
    const repository = browserProgressRepository(inMemoryStorage())
    const progress = { ...newProgress(), mastery: { themes: {}, reviews: { q1: { successes: 1, dueOn: '2026-12-22' } } } }

    repository.save(progress)

    expect(repository.load()).toEqual(progress)
  })

  it('gives back an exam under way and past results', () => {
    const repository = browserProgressRepository(inMemoryStorage())
    const progress = {
      ...newProgress(),
      exams: [{ subject: 'air-law' as const, takenAt: '2026-12-21T10:00:00.000Z', score: 15, asked: 20, passed: true }],
      ongoingExam: beginExam('air-law', questionsNumbered(20), new Date('2026-12-22T10:00:00')),
    }

    repository.save(progress)

    expect(repository.load()).toEqual(progress)
  })

  it('remembers the chosen subject', () => {
    const repository = browserProgressRepository(inMemoryStorage())
    repository.save({ ...newProgress(), subject: 'meteorology' })

    expect(repository.load().subject).toBe('meteorology')
  })

  it('falls back on air law when the saved subject no longer exists', () => {
    const storage = inMemoryStorage({ 'kpengla.progress': JSON.stringify({ ...newProgress(), subject: 'weather' }) })

    expect(browserProgressRepository(storage).load().subject).toBe('air-law')
  })

  it('files flights saved without a subject under air law', () => {
    const flight = { flownAt: '2026-12-23T10:00:00Z', from: 'LFLG', to: 'LFLB', status: 'landed', score: 9, answered: 10 }
    const storage = inMemoryStorage({ 'kpengla.progress': JSON.stringify({ ...newProgress(), logbook: [flight] }) })

    expect(browserProgressRepository(storage).load().logbook[0]!.subject).toBe('air-law')
  })

  it('reads exams saved when air law was the only subject', () => {
    const { subject: _, ...ongoingExam } = beginExam('air-law', questionsNumbered(20), new Date('2026-12-22T10:00:00'))
    const { mastery, logbook } = newProgress()
    const exams = [{ takenAt: '2026-12-21T10:00:00.000Z', score: 15, passed: true }]
    const storage = inMemoryStorage({ 'kpengla.progress': JSON.stringify({ mastery, logbook, exams, ongoingExam }) })

    const progress = browserProgressRepository(storage).load()

    expect(progress.exams[0]).toMatchObject({ subject: 'air-law', asked: 20, score: 15 })
    expect(progress.ongoingExam?.subject).toBe('air-law')
  })

  it('reads progress saved before mock exams existed', () => {
    const { mastery, logbook } = newProgress()
    const storage = inMemoryStorage({ 'kpengla.progress': JSON.stringify({ mastery, logbook }) })

    expect(browserProgressRepository(storage).load()).toEqual(newProgress())
  })

  it.each(['{broken', '{"version":1}', 'null'])('sets unreadable progress aside instead of losing it: %s', (unreadable) => {
    const storage = inMemoryStorage({ 'kpengla.progress': unreadable })

    expect(browserProgressRepository(storage).load()).toEqual(newProgress())
    expect(storage.items.get('kpengla.progress.unreadable')).toBe(unreadable)
  })
})
