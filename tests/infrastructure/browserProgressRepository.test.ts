import { describe, expect, it } from 'vitest'
import { newProgress } from '../../src/application/revision'
import { browserProgressRepository } from '../../src/infrastructure/browserProgressRepository'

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
