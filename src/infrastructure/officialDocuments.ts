const SERA_AND_FRENCH_RULES =
  'https://www.ecologie.gouv.fr/sites/default/files/documents/sera_complet_version17012026.pdf'
const OVERFLIGHT_ORDER = 'https://www.sia.aviation-civile.gouv.fr/pub/media/reglementation/file/r/d/rda_ta_gen_001.pdf'

export function officialDocumentFor(reference: string): string | undefined {
  if (/^(SERA|FRA)/.test(reference)) return SERA_AND_FRENCH_RULES
  if (reference.startsWith('Arrêté du 10 octobre 1957')) return OVERFLIGHT_ORDER

  return undefined
}
