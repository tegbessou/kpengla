import type { Level, Question, Theme } from '../domain/question'

const OVERFLIGHT_ORDER = 'Arrêté du 10 octobre 1957, art. 1er'

export const questionBank: readonly Question[] = [
  ...questionsOn('traffic', 1, [
    {
      id: 'traffic-head-on',
      statement: 'Deux avions se rapprochent de face et risquent l’abordage. Que fait chaque pilote ?',
      right: 'Il oblique vers sa droite',
      wrong: ['Il oblique vers sa gauche', 'Il monte de 500 ft', 'Il conserve son cap si l’autre est plus petit'],
      explanation: 'De face ou presque, personne n’a la priorité : les deux aéronefs obliquent vers leur droite.',
      references: ['SERA.3210 c) 1)'],
    },
    {
      id: 'traffic-glider-converging',
      statement: 'Un avion à moteur et un planeur suivent des routes convergentes, à peu près au même niveau. Qui cède le passage ?',
      right: 'L’avion, dans tous les cas',
      wrong: ['Le planeur, dans tous les cas', 'Celui qui voit l’autre à sa droite', 'Le plus rapide des deux'],
      explanation: 'Les aérodynes à moteur cèdent le passage aux dirigeables, aux planeurs et aux ballons. Cette règle passe avant celle de la droite.',
      references: ['SERA.3210 c) 2) i)'],
    },
    {
      id: 'traffic-steady-red-in-flight',
      statement: 'En vol dans le circuit, sans radio, vous recevez de la tour un feu rouge continu. Que signifie-t-il ?',
      right: 'Cédez le passage à un autre aéronef et restez dans le circuit',
      wrong: ['Aérodrome dangereux, n’atterrissez pas', 'Atterrissez immédiatement', 'Revenez pour atterrir'],
      explanation: 'Rouge continu : vous attendez dans le circuit. La série d’éclats rouges, elle, signale un aérodrome dangereux où il ne faut pas atterrir.',
      references: ['SERA, appendice 1, § 3.1.1'],
    },
    {
      id: 'traffic-circuit-turns',
      statement: 'Sans indication contraire, dans quel sens un avion effectue-t-il ses virages en approche et après le décollage ?',
      right: 'À gauche',
      wrong: ['À droite', 'Du côté opposé au vent', 'Au choix du pilote'],
      explanation: 'Les virages se font à gauche, sauf instruction ou indication contraire. Un circuit à droite est donc une exception qui doit être indiquée.',
      references: ['SERA.3225 c)'],
    },
  ]),
  ...questionsOn('traffic', 2, [
    {
      id: 'traffic-aeroplane-on-right',
      statement: 'En avion, vous voyez un autre avion à votre droite, au même niveau, sur une route convergente. Que faites-vous ?',
      right: 'Vous vous écartez, en évitant de passer devant lui',
      wrong: ['Vous conservez cap et vitesse', 'Vous accélérez pour passer devant lui', 'Vous attendez qu’il s’écarte'],
      explanation: 'Celui qui voit l’autre à sa droite s’écarte. Il évite de passer devant, au-dessus ou au-dessous, sauf à bonne distance et en tenant compte de la turbulence de sillage.',
      references: ['SERA.3210 c)', 'SERA.3210 c) 2)'],
    },
    {
      id: 'traffic-two-landing',
      statement: 'Deux avions s’approchent d’un aérodrome pour atterrir. Aucun n’est encore en approche finale. Qui cède le passage ?',
      right: 'Celui qui est le plus haut',
      wrong: ['Celui qui est le plus bas', 'Le plus rapide', 'Celui qui voit l’autre à sa gauche'],
      explanation: 'Le plus haut cède le passage au plus bas. Le plus bas ne peut pas en profiter pour se placer devant un avion déjà en finale.',
      references: ['SERA.3210 c) 4) i)'],
    },
    {
      id: 'traffic-overtaking',
      statement: 'En vol, vous rattrapez un avion plus lent qui suit la même route. Comment le dépassez-vous ?',
      right: 'En obliquant vers la droite, car il a la priorité',
      wrong: ['En obliquant vers la gauche, comme sur la route', 'Par-dessus, car vous avez la priorité', 'Du côté de votre choix, s’il vous a vu'],
      explanation: 'L’aéronef dépassé a la priorité. Celui qui dépasse s’écarte vers la droite, en montée, en descente comme en palier, jusqu’à l’avoir entièrement distancé.',
      references: ['SERA.3210 c) 3)'],
    },
  ]),
  ...questionsOn('traffic', 3, [
    {
      id: 'traffic-towing-on-left',
      statement: 'En avion, vous voyez à votre gauche, au même niveau, un avion qui remorque un planeur sur une route convergente. Qui cède le passage ?',
      right: 'Vous, car il remorque un autre aéronef',
      wrong: ['Lui, car il vous voit à sa droite', 'Lui, car il est moins manœuvrant', 'Personne, chacun oblique vers sa droite'],
      explanation: 'Un aéronef à moteur cède le passage à ceux qu’il voit remorquer un aéronef ou un objet. Cette exception l’emporte sur la règle de la droite.',
      references: ['SERA.3210 c) 2) iv)'],
    },
    {
      id: 'traffic-seventy-degrees',
      statement: 'Vous approchez d’un avion par l’arrière, sur une trajectoire à 50° de son plan de symétrie. Il est à votre gauche. Qui a la priorité ?',
      right: 'Lui, car vous êtes en train de le dépasser',
      wrong: ['Vous, car il vous a à sa droite', 'Vous, car vous êtes le plus rapide', 'Aucun des deux, vous obliquez tous deux à droite'],
      explanation: 'En dessous de 70° avec le plan de symétrie de l’autre, ce n’est pas une convergence mais un dépassement. L’aéronef dépassé a la priorité.',
      references: ['SERA.3210 c) 3)'],
    },
    {
      id: 'traffic-green-flashes',
      statement: 'En panne radio dans le circuit, vous recevez de la tour une série d’éclats verts. Que pouvez-vous en déduire ?',
      right: 'Vous devez revenir pour atterrir, mais l’autorisation d’atterrir viendra plus tard',
      wrong: ['Vous êtes autorisé à atterrir', 'Vous devez atterrir ici et gagner l’aire de trafic', 'Vous devez rester dans le circuit et céder le passage'],
      explanation: 'Éclats verts en vol : revenez pour atterrir. Seul le feu vert continu autorise l’atterrissage. Les éclats blancs demandent d’atterrir et de gagner l’aire de trafic.',
      references: ['SERA, appendice 1, § 3.1.1'],
    },
  ]),

  ...questionsOn('airspace', 1, [
    {
      id: 'airspace-class-without-vfr',
      statement: 'Dans quelle classe d’espace aérien les vols VFR ne sont-ils pas admis ?',
      right: 'Classe A',
      wrong: ['Classe C', 'Classe D', 'Classe E'],
      explanation: 'En classe A, seuls les vols IFR sont admis. Les minimums VMC qui y figurent sont donnés à titre indicatif.',
      references: ['SERA.6001 a) 1)', 'SERA.5001, tableau S5-1'],
    },
    {
      id: 'airspace-entering-class-d',
      statement: 'En VFR, que vous faut-il pour entrer dans un espace de classe D ?',
      right: 'Un contact radio et une clairance ATC',
      wrong: ['Un contact radio seulement', 'Un plan de vol IFR', 'Rien, si la visibilité dépasse 5 km'],
      explanation: 'En classe D, tous les vols sont soumis à une clairance et gardent une communication radio permanente. Un simple contact ne vaut pas autorisation d’entrer.',
      references: ['SERA.6001 a) 4)'],
    },
    {
      id: 'airspace-low-class-g-clouds',
      statement: 'En VFR de jour, en classe G, vous volez à 1 500 ft AMSL au-dessus de la mer. Quelle distance devez-vous garder par rapport aux nuages ?',
      right: 'Rester hors des nuages, avec la surface en vue',
      wrong: ['1 500 m horizontalement et 300 m verticalement', '300 m dans toutes les directions', '1 000 m horizontalement et 150 m verticalement'],
      explanation: 'En classes F et G, à 3 000 ft AMSL et au-dessous, il suffit de rester hors des nuages avec le sol en vue. La distance chiffrée s’applique plus haut, ou dans les autres classes.',
      references: ['SERA.5001, tableau S5-1'],
    },
  ]),
  ...questionsOn('airspace', 2, [
    {
      id: 'airspace-low-class-g-visibility',
      statement: 'En avion, de jour, en classe G, vous volez à 2 000 ft AMSL au-dessus d’une plaine au niveau de la mer, à 110 kt IAS. Quels sont les minimums VMC en France ?',
      right: 'Visibilité 1 500 m, hors des nuages, sol en vue',
      wrong: ['Visibilité 5 km, à 1 500 m et 300 m des nuages', 'Visibilité 800 m, hors des nuages, sol en vue', 'Visibilité 1 500 m, à 1 500 m et 300 m des nuages'],
      explanation: 'La règle européenne demande 5 km, mais la France permet 1 500 m dans cette tranche si la vitesse indiquée ne dépasse pas 140 kt. La valeur de 800 m est réservée aux hélicoptères.',
      references: ['SERA.5001, tableau S5-1', 'FRA.5001 a)'],
    },
    {
      id: 'airspace-low-class-e',
      statement: 'En avion, de jour, en classe E, vous volez à 2 000 ft AMSL au-dessus d’une plaine au niveau de la mer. Quels sont les minimums VMC ?',
      right: 'Visibilité 5 km, à 1 500 m horizontalement et 300 m verticalement des nuages',
      wrong: ['Visibilité 1 500 m, hors des nuages, sol en vue', 'Visibilité 5 km, hors des nuages, sol en vue', 'Visibilité 8 km, à 1 500 m horizontalement et 300 m verticalement des nuages'],
      explanation: 'La classe E est un espace contrôlé : l’allègement des basses couches ne vaut que pour les classes F et G. Les 8 km ne s’appliquent qu’à partir de 10 000 ft AMSL.',
      references: ['SERA.5001, tableau S5-1'],
    },
    {
      id: 'airspace-above-ten-thousand',
      statement: 'En VFR, en classe E, vous volez à 11 500 ft AMSL. Quelle est la visibilité en vol minimale ?',
      right: '8 km',
      wrong: ['5 km', '10 km', '1 500 m'],
      explanation: 'À 10 000 ft AMSL et au-dessus, la visibilité minimale passe de 5 à 8 km. La distance aux nuages ne change pas.',
      references: ['SERA.5001, tableau S5-1'],
    },
    {
      id: 'airspace-class-d-separation',
      statement: 'En VFR en classe D, de quels vols le contrôle vous sépare-t-il ?',
      right: 'D’aucun : il vous informe du trafic',
      wrong: ['Des vols IFR seulement', 'Des vols VFR seulement', 'De tous les vols'],
      explanation: 'En classe D, seuls les vols IFR sont séparés entre eux. Un vol VFR reçoit l’information sur le trafic, et une suggestion d’évitement s’il la demande.',
      references: ['SERA.6001 a) 4)', 'SERA, appendice 4'],
    },
  ]),
  ...questionsOn('airspace', 3, [
    {
      id: 'airspace-class-c-separation',
      statement: 'En VFR en classe C, quel service recevez-vous vis-à-vis des autres vols ?',
      right: 'Séparation avec les IFR, information de trafic sur les VFR',
      wrong: ['Séparation avec tous les vols', 'Information de trafic sur tous les vols, sans séparation', 'Séparation avec les VFR, information de trafic sur les IFR'],
      explanation: 'La classe C sépare les VFR des IFR, mais pas les VFR entre eux. La séparation de tous les vols correspond à la classe B, l’information seule à la classe D.',
      references: ['SERA.6001 a) 3)', 'SERA, appendice 4'],
    },
    {
      id: 'airspace-special-vfr',
      statement: 'De jour, en avion à 100 kt IAS, vous voulez atterrir dans une CTR de classe D. Visibilité au sol 3 km, plafond 1 200 ft. Est-ce possible ?',
      right: 'Oui, avec une clairance VFR spécial',
      wrong: ['Oui, en VFR normal avec un contact radio', 'Non, le plafond est inférieur à 1 500 ft', 'Non, le VFR spécial exige 5 km de visibilité'],
      explanation: 'Sous 1 500 ft de plafond ou 5 km de visibilité, il faut une clairance. Le VFR spécial descend jusqu’à 600 ft de plafond et 1 500 m de visibilité, de jour, à 140 kt IAS au plus.',
      references: ['SERA.5005 b)', 'SERA.5010'],
    },
    {
      id: 'airspace-class-g-over-high-ground',
      statement: 'En avion, de jour, en classe G, à 100 kt IAS, vous volez à 4 800 ft AMSL au-dessus d’un plateau situé à 4 000 ft AMSL. Quels sont les minimums VMC en France ?',
      right: 'Visibilité 1 500 m, hors des nuages, sol en vue',
      wrong: ['Visibilité 5 km, à 1 500 m et 300 m des nuages', 'Visibilité 8 km, à 1 500 m et 300 m des nuages', 'Visibilité 5 km, hors des nuages, sol en vue'],
      explanation: 'La limite est la plus haute des deux : 3 000 ft AMSL, ou 1 000 ft au-dessus du relief. Ici elle est à 5 000 ft AMSL, donc vous êtes encore dans la tranche basse.',
      references: ['SERA.5001, tableau S5-1', 'FRA.5001 a)'],
    },
  ]),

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
      explanation: 'Calé sur le QNH, il indique une altitude. Pour lire une hauteur au-dessus de l’aérodrome, on le cale sur la pression du terrain. Pour un niveau de vol, sur 1013,2 hPa.',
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
      explanation: 'La règle européenne donne 300 m au-dessus de l’obstacle le plus élevé, mais l’arrêté français est plus exigeant : 500 m jusqu’à 1 200 m de largeur, 1 000 m jusqu’à 3 600 m, 1 500 m au-delà.',
      references: [`${OVERFLIGHT_ORDER}, B`, 'FRA.3105', 'SERA.5005 f) 1)'],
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

interface QuestionDraft {
  readonly id: string
  readonly statement: string
  readonly right: string
  readonly wrong: readonly [string, string, string]
  readonly explanation: string
  readonly references: readonly string[]
}

function questionsOn(theme: Theme, level: Level, drafts: readonly QuestionDraft[]): Question[] {
  return drafts.map(({ id, statement, right, wrong, explanation, references }) => {
    const wrongChoices = wrong.map((text) => ({ text, correct: false }))

    return { id, theme, level, statement, choices: [{ text: right, correct: true }, ...wrongChoices], explanation, references }
  })
}
