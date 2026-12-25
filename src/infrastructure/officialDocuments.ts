const EUR_LEX = 'https://eur-lex.europa.eu/legal-content/FR/TXT/?uri=CELEX:'
const AIRPLANE_FLYING_HANDBOOK =
  'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/airplane_handbook/'

const DOCUMENTS: readonly { readonly citedAs: RegExp; readonly url: string }[] = [
  {
    citedAs: /^((GM|AMC)\d )?(SERA|FRA)/,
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
  { citedAs: /^Règlement 376\/2014/, url: `${EUR_LEX}02014R0376-20180911` },
  { citedAs: /^Règlement 2015\/1018/, url: `${EUR_LEX}02015R1018-20260817` },
  { citedAs: /^Règlement 300\/2008/, url: `${EUR_LEX}02008R0300-20260802` },
  { citedAs: /^Règlement 2017\/373/, url: `${EUR_LEX}02017R0373-20261004` },
  { citedAs: /^Météo-France, Guide aviation/, url: 'https://aviation.meteo.fr/documentation/guide_aviation.pdf' },
  { citedAs: /^FAA, Aviation Weather/, url: 'https://www.faa.gov/sites/faa.gov/files/FAA-H-8083-28B.pdf' },
  { citedAs: /^FAA, Airplane Flying Handbook, chap\. 2$/, url: `${AIRPLANE_FLYING_HANDBOOK}03_afh_ch2.pdf` },
  { citedAs: /^FAA, Airplane Flying Handbook, chap\. 3$/, url: `${AIRPLANE_FLYING_HANDBOOK}04_afh_ch3.pdf` },
  { citedAs: /^FAA, Airplane Flying Handbook, chap\. 5$/, url: `${AIRPLANE_FLYING_HANDBOOK}06_afh_ch5.pdf` },
  { citedAs: /^FAA, Airplane Flying Handbook, chap\. 9$/, url: `${AIRPLANE_FLYING_HANDBOOK}10_afh_ch9.pdf` },
  { citedAs: /^Définition de l’OACI, reprise par SKYbrary/, url: 'https://skybrary.aero/articles/runway-incursion' },
  {
    citedAs: /^US Navy, P-203/,
    url: 'https://navyflightmanuals.tpub.com/P-203/Characteristics-Of-A-Lambert-Conformal-Projection-23.htm',
  },
  { citedAs: /^USGS, Map Projections/, url: 'https://pubs.usgs.gov/gip/70047422/report.pdf' },
  {
    citedAs: /^FAA, AIM, chap\. 1-1$/,
    url: 'https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap1_section_1.html',
  },
  {
    citedAs: /^FAA, AIM, chap\. 4-5$/,
    url: 'https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap4_section_5.html',
  },
  { citedAs: /^Cessna 172RG, manuel de vol, feux$/, url: 'https://edwilliams.org/172RG_POH/3-6.html' },
  {
    citedAs: /^Cessna 172RG, manuel de vol, atterrissage forcé$/,
    url: 'https://edwilliams.org/172RG_POH/3-4.html',
  },
  {
    citedAs: /^FAA, SAFO 09013$/,
    url: 'https://www.faa.gov/sites/faa.gov/files/other_visit/aviation_industry/airline_operators/airline_safety/SAFO09013.pdf',
  },
  {
    citedAs: /^AMC1 NCO\.OP\.125/,
    url: 'https://regulatorylibrary.caa.co.uk/965-2012/Content/Document%20Structure/07%20NCO/3%20AMC/AMC1%20NCO%20OP%20125%20b%20Fuel%20energy.htm',
  },
  {
    citedAs: /^FAA, AIM, chap\. 8-1$/,
    url: 'https://www.faa.gov/air_traffic/publications/atpubs/aim_html/chap8_section_1.html',
  },
  {
    citedAs: /^FAA, Hearing and Noise/,
    url: 'https://www.faa.gov/pilots/safety/pilotsafetybrochures/media/hearing.pdf',
  },
  {
    citedAs: /^FAA, Circadian Rhythm/,
    url: 'https://www.faa.gov/pilots/safety/pilotsafetybrochures/media/circadian_rhythm.pdf',
  },
  {
    citedAs: /^FAA, Aviation Instructor/,
    url: 'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/aviation_instructors_handbook/aviation_instructors_handbook.pdf',
  },
  { citedAs: /^Règlement 965\/2012/, url: `${EUR_LEX}02012R0965-20261203` },
  { citedAs: /^INRS/, url: 'https://www.inrs.fr/media.html?refINRS=ED%206054' },
  {
    citedAs: /^SPHAIR/,
    url: 'https://lernprogramm.sphair.ch/en/preparation-for-and-actions-after-flight/starting-and-stopping-the-engine/priming-mixture-carburettor-fire',
  },
  { citedAs: /^FAA, Airplane Flying Handbook, chap\. 18$/, url: `${AIRPLANE_FLYING_HANDBOOK}19_afh_ch18.pdf` },
  {
    citedAs: /^Manuel MSD, présentation du système nerveux$/,
    url: 'https://www.msdmanuals.com/fr/accueil/troubles-du-cerveau-de-la-moelle-%C3%A9pini%C3%A8re-et-des-nerfs/biologie-du-syst%C3%A8me-nerveux/pr%C3%A9sentation-du-syst%C3%A8me-nerveux',
  },
  {
    citedAs: /^Manuel MSD, système nerveux autonome$/,
    url: 'https://www.msdmanuals.com/fr/accueil/troubles-du-cerveau-de-la-moelle-%C3%A9pini%C3%A8re-et-des-nerfs/troubles-du-syst%C3%A8me-nerveux-autonome/pr%C3%A9sentation-du-syst%C3%A8me-nerveux-autonome',
  },
  {
    citedAs: /^UK CAA, gastro-entérite/,
    url: 'https://www.caa.co.uk/media/2zwdr5ww/20230823-gastroenteritis-guidance-v2-0.pdf',
  },
  {
    citedAs: /^FAA, AC 60-22/,
    url: 'https://www.faa.gov/sites/faa.gov/files/2022-10/AC60-22part1.pdf',
  },
  {
    citedAs: /^Cours de météorologie, tpub\.com, p\. 1-24$/,
    url: 'https://www.tpub.com/weather2/1-24.htm',
  },
  {
    citedAs: /^US Weather Bureau, Altimeters/,
    url: 'https://digital.library.unt.edu/ark:/67531/metadc1242579/m2/1/high_res_d/c-30-65-18.pdf',
  },
  {
    citedAs: /^Embry-Riddle, Warm vs/,
    url: 'https://wx.erau.edu/faculty/mullerb/Wx365/Warm_cold_core/warm_cold_core.html',
  },
  {
    citedAs: /^Stull, Practical Meteorology/,
    url: 'https://www.eoas.ubc.ca/books/Practical_Meteorology/mse3/Ch13-Cyclones.pdf',
  },
  {
    citedAs: /^US Navy, Fundamentals of Aerodynamics/,
    url: 'https://www.cnatra.navy.mil/training/assets/media/aerodynamics/aero-trainee-guide.pdf',
  },
  {
    citedAs: /^NASA TP-2932$/,
    url: 'https://ntrs.nasa.gov/api/citations/19890016580/downloads/19890016580.pdf',
  },
  {
    citedAs: /^FAA, Powerplant Handbook, p\. 9-/,
    url: 'https://www.faa.gov/sites/faa.gov/files/11_amtp_ch9.pdf',
  },
  {
    citedAs: /^FAA, Airframe Handbook vol\. 2/,
    url: 'https://www.faa.gov/sites/faa.gov/files/2022-06/amt_airframe_hb_vol_2.pdf',
  },
  {
    citedAs: /^FAA, Airframe Handbook/,
    url: 'https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/FAA-H-8083-31B_Aviation_Maintenance_Technician_Handbook.pdf',
  },
  {
    citedAs: /^FAA, Instrument Flying Handbook/,
    url: 'https://www.faa.gov/sites/faa.gov/files/regulations_policies/handbooks_manuals/aviation/FAA-H-8083-15B.pdf',
  },
  {
    citedAs: /^FAA, Pilot/,
    url: 'https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/faa-h-8083-25c.pdf',
  },
  {
    citedAs: /^SIA, Recueil de critères cartographiques/,
    url: 'https://www.sia.aviation-civile.gouv.fr/media/reglementation/file/r/e/recueil_de_crit_res_cartographiques_v.2.2.pdf',
  },
  {
    citedAs: /^SIA, AIC A 04\/19/,
    url: 'https://sia.aviation-civile.gouv.fr/pub/media/store/documents/file/l/f/lf_circ_2019_a_004_fr.pdf',
  },
  { citedAs: /^SIA, AIC A 06\/25/, url: 'https://www.sia.aviation-civile.gouv.fr/documents/download/f/d/14940319' },
  {
    citedAs: /^OACI, annexe 3\b/,
    url: 'https://www.bazl.admin.ch/dam/fr/sd-web/3MhPJDEszhIT/an03_cons_fr.pdf',
  },
  {
    citedAs: /^OACI, annexe 4/,
    url: 'https://www.bazl.admin.ch/dam/fr/sd-web/CcuOn5AWypLl/icao_annex_4_aeronauticalcharts.pdf',
  },
  {
    citedAs: /^OACI, Doc 10066/,
    url: 'https://www.bazl.admin.ch/dam/fr/sd-web/a5B1dV8TNhUW/10066_cons_fr.pdf',
  },
  {
    citedAs: /^OACI, annexe 12/,
    url: 'https://ffac.ch/wp-content/uploads/2019/12/ICAO-Annex-12-Search-and-Rescue-9th-ed.-amd.-19-2024.pdf',
  },
  {
    citedAs: /^OACI, annexe 14/,
    url: 'https://www.bazl.admin.ch/dam/fr/sd-web/PzvzqQpFptul/an14_v1_cons_fr.pdf',
  },
  {
    citedAs: /^Code des transports/,
    url: 'https://aida.ineris.fr/sites/aida/files/2023-11/d20231031_annexe.pdf',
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
