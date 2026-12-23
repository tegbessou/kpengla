import { questionsOn } from './questionsOn'

const DGAC_GUIDE = 'DGAC, services d’information aéronautique'

export const informationQuestions = [
  ...questionsOn('information', 1, [
    {
      id: 'information-aip',
      statement: 'Quel type d’information trouve-t-on dans l’AIP ?',
      right: 'Des informations durables, essentielles à la navigation aérienne',
      wrong: ['Les prévisions météorologiques du jour', 'Uniquement les dangers temporaires', 'Les plans de vol déposés'],
      explanation: 'L’AIP rassemble l’information permanente d’un État : règles, espaces, aérodromes. Les changements temporaires passent par des NOTAM ou des suppléments.',
      references: ['SERA, article 2, définition 13', `${DGAC_GUIDE}, p. 5 et 7`],
    },
    {
      id: 'information-double-cross',
      statement: 'Une double croix blanche est posée sur l’aire à signaux d’un aérodrome. Que signifie-t-elle ?',
      right: 'Des vols de planeurs sont en cours',
      wrong: ['La piste est fermée', 'L’atterrissage est interdit', 'Des parachutages sont en cours'],
      explanation: 'La double croix blanche annonce une activité de planeurs. Une croix simple, posée sur une piste ou une voie de circulation, signale une zone impropre aux manœuvres.',
      references: ['SERA, appendice 1, § 3.2.8'],
    },
    {
      id: 'information-landing-prohibited',
      statement: 'Sur l’aire à signaux, vous voyez un carré rouge barré de deux diagonales jaunes. Que signifie-t-il ?',
      right: 'Atterrissage interdit, et l’interdiction peut durer',
      wrong: ['Précautions spéciales à l’atterrissage', 'Circuit de piste à droite', 'Atterrissage sur les pistes seulement'],
      explanation: 'Deux diagonales : atterrissage interdit. Une seule diagonale : précautions spéciales à prendre en approche et à l’atterrissage.',
      references: ['SERA, appendice 1, § 3.2.1', 'SERA, appendice 1, § 3.2.2'],
    },
  ]),
  ...questionsOn('information', 2, [
    {
      id: 'information-airac-cycle',
      statement: 'À quel rythme les changements publiés selon le calendrier AIRAC entrent-ils en vigueur ?',
      right: 'Tous les 28 jours',
      wrong: ['Tous les 7 jours', 'Tous les 14 jours', 'Le premier jour de chaque mois'],
      explanation: 'Le calendrier est international : les modifications importantes prévues à l’avance entrent en vigueur à des dates communes, tous les 28 jours.',
      references: [`${DGAC_GUIDE}, p. 16`],
    },
    {
      id: 'information-airspace-section',
      statement: 'Dans quelle partie de l’AIP cherchez-vous les renseignements sur l’espace aérien et son utilisation ?',
      right: 'ENR',
      wrong: ['GEN', 'AD', 'AIC'],
      explanation: 'ENR traite de l’espace aérien, AD des aérodromes, GEN des données administratives et explicatives. L’AIC est une circulaire, séparée de l’AIP.',
      references: [`${DGAC_GUIDE}, p. 5 et 7`],
    },
    {
      id: 'information-long-temporary-change',
      statement: 'Une modification temporaire de l’espace aérien exige une carte et un long texte. Sous quelle forme est-elle publiée ?',
      right: 'Un SUP AIP',
      wrong: ['Une AIC', 'Un amendement permanent de l’AIP', 'Une nouvelle édition de la carte au 1/500 000'],
      explanation: 'Une information temporaire passe par NOTAM. Si elle demande un long texte, une carte ou un tableau, elle est publiée en supplément à l’AIP.',
      references: [`${DGAC_GUIDE}, p. 25`],
    },
    {
      id: 'information-single-diagonal',
      statement: 'Sur l’aire à signaux, un carré rouge ne porte qu’une seule diagonale jaune. Pouvez-vous atterrir ?',
      right: 'Oui, avec des précautions spéciales',
      wrong: ['Non, l’aérodrome est fermé', 'Oui, mais seulement en planeur', 'Oui, sans précaution particulière'],
      explanation: 'Une seule diagonale signale un mauvais état de l’aire de manœuvre, ou une autre raison d’être prudent en approche et à l’atterrissage. Avec deux diagonales, l’atterrissage est interdit.',
      references: ['SERA, appendice 1, § 3.2.2'],
    },
  ]),
  ...questionsOn('information', 3, [
    {
      id: 'information-dumb-bell-with-bars',
      statement: 'Sur l’aire à signaux, vous voyez une haltère blanche dont chaque extrémité ronde porte une bande noire. Que pouvez-vous faire ?',
      right: 'Atterrir et décoller sur les pistes seulement, mais circuler ailleurs',
      wrong: ['Atterrir, décoller et circuler sur les pistes et voies de circulation seulement', 'Atterrir et décoller où vous voulez, mais circuler sur les voies seulement', 'Atterrir seulement après accord de la tour'],
      explanation: 'Avec les bandes noires, seuls l’atterrissage et le décollage sont limités aux pistes. Sans bande, l’haltère impose aussi de circuler sur les pistes et voies de circulation.',
      references: ['SERA, appendice 1, § 3.2.3'],
    },
    {
      id: 'information-apron-area',
      statement: 'Votre avion est stationné sur l’aire de trafic pour faire le plein. Dans quelle zone de l’aérodrome se trouve-t-il ?',
      right: 'Dans l’aire de mouvement, mais pas dans l’aire de manœuvre',
      wrong: ['Dans l’aire de manœuvre, mais pas dans l’aire de mouvement', 'Dans l’aire de manœuvre et dans l’aire de mouvement', 'Ni dans l’une ni dans l’autre'],
      explanation: 'L’aire de mouvement comprend l’aire de manœuvre et les aires de trafic. L’aire de manœuvre, elle, exclut les aires de trafic.',
      references: ['SERA, article 2, définitions 42, 94 et 96'],
    },
    {
      id: 'information-yellow-crosses',
      statement: 'Des croix jaunes sont peintes au sol sur un aérodrome. Que signalent-elles ?',
      right: 'Une voie de circulation, ou une partie de celle-ci, impropre aux manœuvres',
      wrong: ['Une piste fermée', 'Un point d’attente avant piste', 'Une zone réservée aux planeurs'],
      explanation: 'La couleur indique ce qui est fermé : croix blanches sur une piste, croix jaunes sur une voie de circulation.',
      references: ['SERA, appendice 1, § 3.2.5'],
    },
  ]),
]
