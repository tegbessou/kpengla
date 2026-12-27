import otherSubjectsCoverage from '../../docs/couverture-autres-matieres.md?raw'
import coverage from '../../docs/couverture-droit-aerien.md?raw'
import { describe, expect, it } from 'vitest'
import type { ChartSymbol } from '../../src/domain/chartSymbol'
import { annotate } from '../../src/domain/glossary'
import { isSubjectOpen } from '../../src/domain/examBriefing'
import { questionsOf, THEMES_OF, type Level, type Question, type Subject } from '../../src/domain/question'
import { glossary } from '../../src/infrastructure/glossary'
import { officialDocumentFor } from '../../src/infrastructure/officialDocuments'
import { questionBank } from '../../src/infrastructure/questionBank'
import { CHART_SYMBOLS } from '../../src/ui/chartSymbols'

const LEVELS: Level[] = [1, 2, 3]
const OPEN_SUBJECTS: Subject[] = [
  'air-law',
  'meteorology',
  'human-performance',
  'communications',
  'principles-of-flight',
  'operational-procedures',
  'aircraft-knowledge',
  'performance-and-planning',
  'navigation',
]
const AIRCRAFT_REGISTRATION = /(?<!\p{L})F-(?:[A-Z]{4}|[A-Z]{2})(?!\p{L})/gu
// Leur définition aiderait à répondre : elle attend l’explication.
const EXPLAINED_AFTER_ANSWERING = ['PAN', 'AUTO', 'FM', 'FZFG', 'NCD', 'PROB', 'RVR', 'VRB', 'FUEL', 'ROGER', 'RMZ', 'TMZ', 'BKN', 'KT', 'SHRA', 'TEMPO', 'BECMG', 'CAVOK', 'MAYDAY', 'MINIMUM', 'PRIORITY', 'SIGMET', 'VNE', 'HZ', 'BR', 'FG', 'DZ', 'WINTEM', 'NOSIG', 'OCNL', 'CB', 'ISOL', 'FRQ', 'EMBD', 'STAP', 'AIRMET', 'AFIS', 'NIL', 'TWR', 'AVT', 'APP', 'ACC', 'FIC', 'HS', 'ETE', 'HR', 'TBN', 'EST', 'SFC', 'NOTAMR', 'FEW', 'SCT', 'NSC', 'SW', 'BCFG', 'SPECI', 'COR', 'TS', 'SQL', 'TSGR', 'MOV', 'WKN', 'INTSF', 'STNR', 'NC', 'MT', 'OBSC', 'OBS', 'MOD', 'ICE', 'TL', 'AMD', 'TCU']

function isExplainedAfterAnswering(word: string, question: Question): boolean {
  return EXPLAINED_AFTER_ANSWERING.includes(word) && question.explanation.includes(word)
}

describe('Question bank', () => {
  it('offers at least two questions per theme and level', () => {
    const openThemes = OPEN_SUBJECTS.flatMap((subject) => THEMES_OF[subject])
    for (const theme of openThemes) {
      for (const level of LEVELS) {
        const available = questionBank.filter((question) => question.theme === theme && question.level === level)
        expect(available.length, `${theme}, level ${level}`).toBeGreaterThanOrEqual(2)
      }
    }
  })

  it.each(OPEN_SUBJECTS)('has enough questions to open %s', (subject) => {
    expect(isSubjectOpen(questionBank, subject)).toBe(true)
  })

  it('links every regulation it quotes to an official document', () => {
    const unlinked = questionBank
      .flatMap((question) => question.references)
      .filter((reference) => !officialDocumentFor(reference) && !reference.includes('méthode usuelle'))

    expect(unlinked).toEqual([])
  })

  it.each([
    ['FCL.060 b) 1)', '02011R1178'],
    ['MED.A.020 b)', '02011R1178'],
    ['NCO.GEN.135 a) et b)', '02012R0965'],
    ['Règlement 996/2010, art. 1er', '02010R0996'],
    ['FRA.5001 a)', 'sera_complet'],
    ['Règlement 376/2014, art. 4', '02014R0376'],
    ['Règlement 2015/1018, annexe V, § 1.1', '02015R1018'],
    ['Règlement 300/2008, art. 3', '02008R0300'],
    ['Règlement 2017/373, ATS.TR.405 a)', '02017R0373'],
    ['Code des transports, art. D. 6111-12', 'd20231031'],
    ['AMC1 SERA.6001', 'sera_complet'],
    ['FAA, Airplane Flying Handbook, chap. 5', 'afh_ch5'],
    ['SIA, Recueil de critères cartographiques, chap. 17', 'recueil_de_crit'],
    ['SIA, AIC A 04/19, annexe', 'lf_circ_2019_a_004'],
    ['SIA, AIC A 06/25', '14940319'],
    ['OACI, annexe 4, § 17.8.2', 'icao_annex_4'],
    ['OACI, annexe 12, § 5.6.2', 'Annex-12'],
    ['OACI, Doc 10066, appendice 3', '10066_cons_fr'],
    ['OACI, annexe 14, § 5.3.9.7', 'an14'],
    ['USGS, Map Projections', 'usgs.gov'],
    ['US Navy, P-203, projection Lambert', 'P-203'],
    ['FAA, AIM, chap. 1-1', 'chap1_section_1'],
    ['FAA, AIM, chap. 4-5', 'chap4_section_5'],
    ['Cessna 172RG, manuel de vol, feux', '3-6.html'],
    ['Cessna 172RG, manuel de vol, atterrissage forcé', '3-4.html'],
    ['OACI, annexe 3, chap. 1, 3 et 6', 'an03_cons_fr'],
    ['FAA, Airframe Handbook, chap. 9', 'FAA-H-8083-31B'],
    ['FAA, Instrument Flying Handbook, chap. 5', 'FAA-H-8083-15B'],
    ['FAA, SAFO 09013', 'SAFO09013'],
    ['AMC1 NCO.OP.125(b), texte de l’autorité britannique', 'regulatorylibrary.caa.co.uk'],
    ['FAA, Hearing and Noise in Aviation', 'hearing.pdf'],
    ['FAA, Circadian Rhythm Disruption and Aviation', 'circadian_rhythm'],
    ['FAA, Aviation Instructor’s Handbook, chap. 3', 'aviation_instructors_handbook'],
    ['Règlement 965/2012, annexe I', '02012R0965'],
    ['FAA, AIM, chap. 8-1', 'chap8_section_1'],
    ['Manuel MSD, présentation du système nerveux', 'biologie-du-syst'],
    ['Manuel MSD, système nerveux autonome', 'nerveux-autonome'],
    ['UK CAA, gastro-entérite des équipages', 'gastroenteritis'],
    ['FAA, AC 60-22, § 5, définitions b et g', 'AC60-22'],
    ['Cours de météorologie, tpub.com, p. 1-24', 'weather2/1-24'],
    ['US Weather Bureau, Altimeters, p. 7 et 8', 'c-30-65-18'],
    ['Embry-Riddle, Warm vs. Cold Core', 'warm_cold_core'],
    ['Stull, Practical Meteorology, p. 445', 'Ch13-Cyclones'],
    ['US Navy, Fundamentals of Aerodynamics, p. 26', 'aero-trainee-guide'],
    ['NASA TP-2932', '19890016580'],
    ['FAA, Powerplant Handbook, p. 9-2 et 9-3', 'amtp_ch9'],
    ['FAA, Airframe Handbook vol. 2, p. 14-41', 'airframe_hb_vol_2'],
  ])('links %s to the right document', (reference, document) => {
    expect(officialDocumentFor(reference)).toContain(document)
  })

  it('asks about every chart symbol', () => {
    const shown = new Set(questionBank.map((question) => question.symbol))
    const neverShown = Object.keys(CHART_SYMBOLS).filter((symbol) => !shown.has(symbol as ChartSymbol))

    expect(neverShown).toEqual([])
  })

  it('places every air law question in the coverage table', () => {
    const covered = new Set([...coverage.matchAll(/`([a-z0-9-]+)`/g)].map((match) => match[1]))

    expect([...covered].sort()).toEqual(
      questionsOf(questionBank, 'air-law')
        .map((question) => question.id)
        .sort(),
    )
  })

  it('places every question of the other subjects in their coverage table', () => {
    const covered = new Set([...otherSubjectsCoverage.matchAll(/`([a-z0-9-]+)`/g)].map((match) => match[1]))
    const airLaw = new Set(questionsOf(questionBank, 'air-law').map((question) => question.id))
    const missing = questionBank.map((question) => question.id).filter((id) => !airLaw.has(id) && !covered.has(id))
    const known = new Set(questionBank.map((question) => question.id))
    const unknown = [...covered].filter((id) => id !== undefined && !known.has(id))

    expect({ missing, unknown }).toEqual({ missing: [], unknown: [] })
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
      const text = [question.statement, question.explanation, ...question.choices.map((choice) => choice.text)]
        .join(' ')
        .replace(AIRCRAFT_REGISTRATION, '')
      const unexplained = annotate(text, glossary)
        .filter((part) => !part.meaning)
        .flatMap((part) => part.text.match(/(?<!\p{L})\p{Lu}{2,}(?!\p{L})/gu) ?? [])
        .filter((word) => !(word in glossary) && !isExplainedAfterAnswering(word, question))

      expect(unexplained).toEqual([])
    },
  )
})
