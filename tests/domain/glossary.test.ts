import { describe, expect, it } from 'vitest'
import { annotate } from '../../src/domain/glossary'

const glossary = { VFR: 'règles de vol à vue', AMSL: 'au-dessus du niveau moyen de la mer' }

describe('Glossary', () => {
  it('splits a text around its acronyms', () => {
    expect(annotate('Un vol VFR à 2 000 ft', glossary)).toEqual([
      { text: 'Un vol ' },
      { text: 'VFR', meaning: 'règles de vol à vue' },
      { text: ' à 2 000 ft' },
    ])
  })

  it('explains an acronym only once', () => {
    const explained = annotate('VFR de jour, VFR de nuit', glossary).filter((part) => part.meaning)

    expect(explained).toHaveLength(1)
  })

  it('ignores an acronym hidden inside a longer word', () => {
    expect(annotate('SVFRX', glossary)).toEqual([{ text: 'SVFRX' }])
  })
})
