import { describe, expect, it } from 'vitest'
import { phrase, spoken, written } from '../../src/domain/phrase'

describe('Phrase', () => {
  const runway = { written: '04', spoken: 'zéro quatre' }

  it('reads differently on screen and aloud', () => {
    const clearance = phrase`Piste ${runway}, autorisé atterrissage`

    expect(written(clearance)).toBe('Piste 04, autorisé atterrissage')
    expect(spoken(clearance)).toBe('Piste zéro quatre, autorisé atterrissage')
  })
})
