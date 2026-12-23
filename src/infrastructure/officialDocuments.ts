const EUR_LEX = 'https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:'

const DOCUMENTS: readonly { readonly citedAs: RegExp; readonly url: string }[] = [
  {
    citedAs: /^(SERA|FRA)/,
    url: 'https://www.ecologie.gouv.fr/sites/default/files/documents/sera_complet_version17012026.pdf',
  },
  {
    citedAs: /^Arrêté du 10 octobre 1957/,
    url: 'https://www.sia.aviation-civile.gouv.fr/pub/media/reglementation/file/r/d/rda_ta_gen_001.pdf',
  },
  { citedAs: /modifié par le règlement 2024\/2076$/, url: `${EUR_LEX}32024R2076` },
  { citedAs: /modifié par le règlement 2019\/1747$/, url: `${EUR_LEX}32019R1747` },
  { citedAs: /^FCL\./, url: `${EUR_LEX}32011R1178` },
  { citedAs: /^MED\./, url: `${EUR_LEX}32019R0027` },
  { citedAs: /^NCO\./, url: `${EUR_LEX}32013R0800` },
  { citedAs: /^Règlement 996\/2010/, url: `${EUR_LEX}32010R0996` },
  { citedAs: /^Règlement 376\/2014/, url: `${EUR_LEX}32014R0376` },
  { citedAs: /^Règlement 2015\/1018/, url: `${EUR_LEX}32015R1018` },
  { citedAs: /^Règlement 300\/2008/, url: `${EUR_LEX}32008R0300` },
  { citedAs: /^Règlement 2020\/469/, url: `${EUR_LEX}32020R0469` },
  {
    citedAs: /^OACI, annexe 12/,
    url: 'https://ffac.ch/wp-content/uploads/2019/12/ICAO-Annex-12-Search-and-Rescue-9th-ed.-amd.-19-2024.pdf',
  },
  {
    citedAs: /^OACI, annexe 14/,
    url: 'https://www.bazl.admin.ch/dam/fr/sd-web/PzvzqQpFptul/an14_v1_cons_fr.pdf',
  },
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
