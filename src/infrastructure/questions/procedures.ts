import { questionsOn } from './questionsOn'

const OVERFLIGHT_ORDER = 'Arrêté du 10 octobre 1957, art. 1er'

export const proceduresQuestions = [
  ...questionsOn('procedures', 1, [
    {
      id: 'procedures-radio-failure-code',
      statement: 'Quel code transpondeur signale une panne de radio ?',
      right: '7600',
      wrong: ['7500', '7700', '7000'],
      explanation: '7600 : panne radio. 7700 : urgence. 7500 : intervention illicite. 7000 : vol VFR sans autre instruction, en France métropolitaine.',
      references: ['SERA.13005 a)', 'FRA.13005 b)'],
    },
    {
      id: 'procedures-vfr-code',
      statement: 'En VFR en France métropolitaine, sans instruction du contrôle, quel code transpondeur affichez-vous ?',
      right: '7000',
      wrong: ['2000', '7600', '0000'],
      explanation: 'Sans instruction, un vol VFR affiche 7000 et un vol IFR affiche 2000. Le transpondeur reste en marche pendant tout le vol.',
      references: ['FRA.13005 b)', 'SERA.13001 a)'],
    },
    {
      id: 'procedures-altimeter-on-qnh',
      statement: 'En vol, votre altimètre est calé sur le QNH. Qu’indique-t-il ?',
      right: 'Une altitude, par rapport au niveau moyen de la mer',
      wrong: ['Une hauteur, par rapport au sol survolé', 'Une hauteur, par rapport à l’aérodrome', 'Un niveau de vol'],
      explanation: 'Calé sur le QNH, il indique une altitude. Pour lire une hauteur au-dessus de l’aérodrome, on le cale sur la pression du terrain, appelée calage QFE. Pour un niveau de vol, sur 1013,2 hPa.',
      references: ['SERA, article 2, définitions 39, 78 et 84'],
    },
  ]),
  ...questionsOn('procedures', 2, [
    {
      id: 'procedures-cruising-level-east',
      statement: 'En VFR, en croisière à plus de 3 000 ft au-dessus du sol, vous suivez la route magnétique 085°. Quel niveau choisissez-vous ?',
      right: 'FL 055',
      wrong: ['FL 045', 'FL 050', 'FL 060'],
      explanation: 'De 000° à 179°, un vol VFR prend un niveau impair suivi de 5 : 35, 55, 75, 95. De 180° à 359° : 45, 65, 85. Les niveaux ronds sont ceux des vols IFR.',
      references: ['SERA.5005 g)', 'SERA, appendice 3'],
    },
    {
      id: 'procedures-obstacle-in-the-country',
      statement: 'En croisière VFR de jour, hors agglomération et rassemblement, une antenne haute de 300 ft se dresse à 100 m de votre trajectoire, sur un terrain plat. Quelle est votre hauteur minimale au-dessus du sol ?',
      right: '800 ft',
      wrong: ['500 ft', '600 ft', '1 300 ft'],
      explanation: 'Il faut 500 ft au-dessus de l’obstacle le plus élevé dans un rayon de 150 m. L’antenne est dans ce rayon : 300 + 500 = 800 ft.',
      references: ['SERA.5005 f) 2)'],
    },
    {
      id: 'procedures-domestic-flight-plan',
      statement: 'Vous déposez avant le départ un plan de vol pour un vol VFR intérieur en France. Combien de temps à l’avance au minimum ?',
      right: '30 minutes',
      wrong: ['10 minutes', '60 minutes', '3 heures'],
      explanation: 'La règle européenne prévoit 60 minutes, mais la France a réduit ce délai à 30 minutes pour un vol VFR intérieur.',
      references: ['SERA.4001 d)', 'FRA.4001 d)'],
    },
  ]),
  ...questionsOn('procedures', 3, [
    {
      id: 'procedures-small-town',
      statement: 'En croisière, avec un avion à un seul moteur à pistons, vous survolez en France une agglomération de 800 m de largeur moyenne, sans obstacle notable. Quelle est la hauteur minimale ?',
      right: '500 m',
      wrong: ['150 m', '300 m', '1 000 m'],
      explanation: 'La règle européenne donne 300 m au-dessus de l’obstacle le plus élevé, mais l’arrêté français est plus exigeant : pour un seul moteur à pistons, 500 m jusqu’à 1 200 m de largeur, puis 1 000 m jusqu’à 3 600 m, 1 500 m au-delà.',
      references: [`${OVERFLIGHT_ORDER}, B, C et D`, 'FRA.3105', 'SERA.5005 f) 1)'],
    },
    {
      id: 'procedures-crossing-a-border',
      statement: 'Vous partez en VFR de jour de Grenoble vers l’Italie, sans régulation du trafic ni accord particulier entre États. Que faut-il pour le plan de vol ?',
      right: 'Il est obligatoire, déposé au moins 60 minutes avant le départ',
      wrong: ['Il est obligatoire, déposé au moins 30 minutes avant le départ', 'Il est facultatif de jour en VFR', 'Il est obligatoire seulement si vous traversez un espace contrôlé'],
      explanation: 'Franchir une frontière impose un plan de vol, sauf prescription contraire des États. Le délai réduit à 30 minutes ne vaut que pour les vols VFR intérieurs.',
      references: ['SERA.4001 b) 5)', 'SERA.4001 d) 3)', 'FRA.4001 d)'],
    },
    {
      id: 'procedures-cruising-level-declination',
      statement: 'En VFR, à plus de 3 000 ft au-dessus du sol, vous suivez la route vraie 181°. La déclinaison magnétique est de 3° Est. Quel niveau de croisière convient ?',
      right: 'FL 075',
      wrong: ['FL 065', 'FL 070', 'FL 085'],
      explanation: 'Le niveau dépend de la route magnétique. Avec une déclinaison Est, on la retranche : 181 − 3 = 178°. On est donc dans la moitié 000° à 179°, avec un niveau impair suivi de 5.',
      references: ['SERA.5005 g)', 'SERA, appendice 3', 'Passage de la route vraie à la route magnétique : méthode usuelle de navigation'],
    },
    {
      id: 'procedures-closing-a-flight-plan',
      statement: 'Votre plan de vol couvre tout le trajet jusqu’à un aérodrome sans organisme ATS. Que faites-vous à l’arrivée ?',
      right: 'Vous transmettez au plus tôt un compte rendu d’arrivée à l’organisme ATS le plus proche',
      wrong: ['Rien, le plan de vol se clôt à l’heure d’arrivée prévue', 'Rien, le plan de vol se clôt quand vous quittez la fréquence', 'Vous envoyez un compte rendu dans les 24 heures à l’aérodrome de départ'],
      explanation: 'Sans organisme ATS sur place, c’est à vous de clore le plan de vol, le plus tôt possible après l’atterrissage et par le moyen le plus rapide. Un oubli peut déclencher des recherches inutiles.',
      references: ['SERA.4020 a)', 'SERA.4020 c)'],
    },
  ]),
]
