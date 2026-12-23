import { describe, expect, it } from 'vitest'
import { annotate } from '../../src/domain/glossary'
import { THEMES, type Level } from '../../src/domain/question'
import { glossary } from '../../src/infrastructure/glossary'
import { officialDocumentFor } from '../../src/infrastructure/officialDocuments'
import { questionBank } from '../../src/infrastructure/questionBank'

const LEVELS: Level[] = [1, 2, 3]
// Leur définition donnerait la réponse : elle figure dans l’explication.
const EXPLAINED_AFTER_ANSWERING = ['PAN', 'FUEL', 'ROGER', 'RMZ', 'TMZ', 'STOP']

describe('Question bank', () => {
  it('holds thirty-seven questions per level', () => {
    for (const level of LEVELS) {
      expect(questionBank.filter((question) => question.level === level)).toHaveLength(37)
    }
  })

  it('covers every theme at every level', () => {
    for (const theme of THEMES) {
      const levels = new Set(questionBank.filter((question) => question.theme === theme).map((question) => question.level))
      expect(levels.size).toBe(3)
    }
  })

  it('links every regulation it quotes to an official document', () => {
    const unlinked = questionBank
      .flatMap((question) => question.references)
      .filter((reference) => !officialDocumentFor(reference) && !reference.includes('méthode usuelle'))

    expect(unlinked).toEqual([])
  })

  it('gives each question its own id', () => {
    expect(new Set(questionBank.map((question) => question.id)).size).toBe(questionBank.length)
  })

  it.each(questionBank.map((question) => [question.id, question] as const))(
    '%s has four distinct choices, one right answer and a source',
    (_, question) => {
      expect(new Set(question.choices.map((choice) => choice.text)).size).toBe(4)
      expect(question.choices.filter((choice) => choice.correct)).toHaveLength(1)
      expect(question.references.length).toBeGreaterThan(0)
    },
  )

  it.each(questionBank.map((question) => [question.id, question] as const))(
    '%s only uses acronyms the glossary explains',
    (_, question) => {
      const text = [question.statement, question.explanation, ...question.choices.map((choice) => choice.text)].join(' ')
      const unexplained = annotate(text, glossary)
        .filter((part) => !part.meaning)
        .flatMap((part) => part.text.match(/(?<!\p{L})\p{Lu}{2,5}(?!\p{L})/gu) ?? [])
        .filter((word) => !(word in glossary) && !EXPLAINED_AFTER_ANSWERING.includes(word))

      expect(unexplained).toEqual([])
    },
  )
})
