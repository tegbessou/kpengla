const EUR_LEX = 'https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:'

const DOCUMENTS: readonly { readonly citedAs: RegExp; readonly url: string }[] = [
  {
    citedAs: /^(GM1 )?(SERA|FRA)/,
    url: 'https://www.ecologie.gouv.fr/sites/default/files/documents/sera_complet_version17012026.pdf',
  },
  {
    citedAs: /^Arrêté du 10 octobre 1957/,
    url: 'https://www.sia.aviation-civile.gouv.fr/pub/media/reglementation/file/r/d/rda_ta_gen_001.pdf',
  },
  { citedAs: /^FCL\./, url: `${EUR_LEX}02011R1178-20260430` },
  { citedAs: /^MED\./, url: `${EUR_LEX}02011R1178-20260430` },
  { citedAs: /^NCO\./, url: `${EUR_LEX}02012R0965-20261203` },
  { citedAs: /^Règlement 996\/2010/, url: `${EUR_LEX}02010R0996-20240519` },
  {
    citedAs: /^Convention de Chicago/,
    url: 'https://treaties.un.org/doc/Publication/UNTS/Volume%2015/volume-15-II-102-French.pdf',
  },
  {
    citedAs: /^DGAC, services d’information aéronautique/,
    url: 'https://www.ecologie.gouv.fr/sites/default/files/documents/1_Services_info_aero_IAIP.pdf',
  },
]

export function officialDocumentFor(reference: string): string | undefined {
  return DOCUMENTS.find((document) => document.citedAs.test(reference))?.url
}
