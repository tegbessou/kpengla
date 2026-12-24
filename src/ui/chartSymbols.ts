import type { ChartSymbol } from '../domain/chartSymbol'

interface Drawing {
  // Lue par les lecteurs d’écran : elle décrit la forme sans donner la réponse.
  readonly description: string
  readonly shapes: string
}

const BLACK = '#111111'
const RED = '#d4213d'
const BLUE = '#1f3f94'

function arms(colour: string): string {
  return `<path d="M32 4v12M32 48v12M4 32h12M48 32h12" stroke="${colour}" stroke-width="7"/>`
}

function ring(radius: number, colour: string): string {
  return `<circle cx="32" cy="32" r="${radius}" fill="#ffffff" stroke="${colour}" stroke-width="2.5"/>`
}

function pavedRunway(radius: number, colour: string): string {
  const halfLength = radius - 1
  return `<circle cx="32" cy="32" r="${radius}" fill="${colour}"/>
    <path d="M${32 - halfLength} 32h${2 * halfLength}" stroke="#ffffff" stroke-width="6" transform="rotate(-20 32 32)"/>`
}

function letter(text: string, colour: string): string {
  return `<text x="32" y="40" text-anchor="middle" font-family="Arial, sans-serif" font-size="22" fill="${colour}">${text}</text>`
}

function activityNumber(text: string, x: number, y: number): string {
  return `<text x="${x}" y="${y}" font-family="Arial, sans-serif" font-size="13" font-weight="700" fill="${RED}">${text}</text>`
}

const HEXAGON = `<path d="M20 32l6-10.4h12L44 32l-6 10.4H26z" fill="none" stroke="${BLUE}" stroke-width="2.5"/><circle cx="32" cy="32" r="2" fill="${BLUE}"/>`

function dottedRing(radius: number): string {
  return `<circle cx="32" cy="32" r="${radius}" fill="none" stroke="${BLUE}" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="0 5"/>`
}

export const CHART_SYMBOLS: Readonly<Record<ChartSymbol, Drawing>> = {
  'civil-paved-aerodrome': {
    description: 'Disque noir à quatre branches, traversé par une barre blanche',
    shapes: arms(BLACK) + pavedRunway(17, BLACK),
  },
  'civil-unpaved-aerodrome': {
    description: 'Cercle noir vide à quatre branches',
    shapes: arms(BLACK) + ring(16, BLACK),
  },
  'mixed-aerodrome': {
    description: 'Double cercle noir à quatre branches, disque intérieur traversé par une barre blanche',
    shapes: arms(BLACK) + ring(18, BLACK) + pavedRunway(13, BLACK),
  },
  'military-aerodrome': {
    description: 'Double cercle rouge sans branche, disque intérieur traversé par une barre blanche',
    shapes: ring(20, RED) + pavedRunway(15, RED),
  },
  'private-aerodrome': {
    description: 'Cercle bleu à quatre branches portant la lettre P',
    shapes: arms(BLUE) + ring(16, BLUE) + letter('P', BLUE),
  },
  'disused-aerodrome': {
    description: 'Cercle noir portant la lettre X',
    shapes: ring(18, BLACK) + '<path d="M25 21l14 22M39 21L25 43" stroke="#111111" stroke-width="2.5"/>',
  },
  heliport: {
    description: 'Cercle noir à quatre branches portant la lettre H',
    shapes: arms(BLACK) + ring(16, BLACK) + letter('H', BLACK),
  },
  'water-aerodrome': {
    description: 'Cercle noir à quatre branches contenant une ancre',
    shapes: `${arms(BLACK)}${ring(16, BLACK)}
      <g fill="none" stroke="${BLACK}" stroke-width="2"><circle cx="32" cy="22" r="2"/><path d="M32 24v18M26 27h12M22 34c1 11 19 11 20 0M22 34l-1 4M22 34l4 2M42 34l1 4M42 34l-4 2"/></g>`,
  },
  'nuclear-plant': {
    description: 'Trois secteurs noirs disposés en trèfle autour d’un point',
    shapes: [0, 120, 240]
      .map((angle) => `<path d="M32 32L22 14.7A20 20 0 0 1 42 14.7z" fill="${BLACK}" transform="rotate(${angle + 60} 32 32)"/>`)
      .join('') + `<circle cx="32" cy="32" r="5" fill="${BLACK}" stroke="#ffffff" stroke-width="2"/>`,
  },
  vor: { description: 'Hexagone bleu avec un point au centre', shapes: HEXAGON },
  'vor-dme': {
    description: 'Hexagone bleu avec un point au centre, inscrit dans un rectangle',
    shapes: `${HEXAGON}<path d="M18 20h28v24H18z" fill="none" stroke="${BLUE}" stroke-width="2.5"/>`,
  },
  ndb: {
    description: 'Point entouré de plusieurs cercles de pointillés bleus',
    shapes: `<circle cx="32" cy="32" r="2.5" fill="${BLUE}"/>${[8, 13, 18, 23].map(dottedRing).join('')}`,
  },
  'compulsory-reporting-point': {
    description: 'Triangle noir plein, pointe en haut',
    shapes: `<path d="M32 16l17 30H15z" fill="${BLACK}"/>`,
  },
  'on-request-reporting-point': {
    description: 'Triangle noir vide, pointe en haut',
    shapes: `<path d="M32 16l17 30H15z" fill="#ffffff" stroke="${BLACK}" stroke-width="2.5"/>`,
  },
  'lit-obstacle': {
    description: 'Chevron étroit pointe en haut, un point à sa base, surmonté de petits traits en éventail',
    shapes: `<g fill="none" stroke="${BLUE}" stroke-width="2.5"><path d="M20 56l12-34 12 34"/><path d="M32 16V6M25 18l-6-8M39 18l6-8M22 24l-10-3M42 24l10-3"/></g><circle cx="32" cy="54" r="2.5" fill="${BLUE}"/>`,
  },
  'obstacle-group': {
    description: 'Deux chevrons étroits entrecroisés, pointes en haut, un point à la base de chacun',
    shapes: `<path d="M12 50l12-34 12 34M28 50l12-34 12 34" fill="none" stroke="${BLUE}" stroke-width="2.5"/><g fill="${BLUE}"><circle cx="24" cy="48" r="2.5"/><circle cx="40" cy="48" r="2.5"/></g>`,
  },
  'wind-turbine': {
    description: 'Mât à trois pales, avec 650 en italique et 328 entre parenthèses',
    shapes: `<g stroke="${BLUE}" stroke-width="3.5"><path d="M18 26v30M12 56h12M18 20V6M15 25L4 32M21 25l11 7"/></g><circle cx="18" cy="23" r="3" fill="${BLUE}"/>
      <g font-family="Arial, sans-serif" font-size="13" fill="${BLUE}"><text x="30" y="18" font-style="italic" font-weight="700">650</text><text x="28" y="54">(328)</text></g>`,
  },
  'cable-car': {
    description: 'Trait fin terminé par un petit carré à chaque bout',
    shapes: `<path d="M8 32h48" stroke="${BLACK}" stroke-width="2"/><path d="M5 28h8v8H5zM51 28h8v8h-8z" fill="${BLACK}"/>`,
  },
  parachuting: {
    description: 'Voile rouge gonflée au-dessus d’une silhouette, avec le nombre 391',
    shapes: `<path d="M5 26q17-14 34 0l-8 9q-9-5-18 0z" fill="${RED}"/>
      <path d="M13 35l8 11M31 35l-8 11M17 21l1 12M27 21l-1 12" stroke="${RED}" stroke-width="1.5"/><path d="M22 46v6l-4 9M22 52l4 9" fill="none" stroke="${RED}" stroke-width="3.5"/><circle cx="22" cy="46" r="3" fill="${BLACK}"/>${activityNumber('391', 40, 17)}`,
  },
  aerobatics: {
    description: 'Avion rouge incliné, entouré d’arcs de cercle, avec le nombre 6130',
    shapes: `<path d="M16 13q16-12 32 0M53 33q-3 12-13 18M8 60q12 0 22-5" fill="none" stroke="${RED}" stroke-width="4"/>
      <path d="M13 34l5 1 4 5 22 13 10-1 3 4-10 4-8-2-24-17-3-4z" fill="${RED}"/><path d="M12 43l10-9" stroke="${RED}" stroke-width="2"/><circle cx="33" cy="37" r="2.5" fill="${BLACK}"/>${activityNumber('6130', 16, 27)}`,
  },
  gliding: {
    description: 'Aéronef rouge aux longues ailes fines, avec le nombre 900',
    shapes: `<path d="M11 46l27-9 23-13" fill="none" stroke="${RED}" stroke-width="3"/><path d="M24 34l2-7h3l2 6 16 2 3 4-22 1z" fill="${RED}"/><path d="M20 28l13-3" stroke="${RED}" stroke-width="2.5"/><circle cx="38" cy="37" r="2.5" fill="${BLACK}"/>${activityNumber('900', 2, 18)}`,
  },
  'small-zone': {
    description: 'Croix rouge à branches fines',
    shapes: `<path d="M32 12v40M12 32h40" stroke="${RED}" stroke-width="4"/>`,
  },
  'small-nature-reserve': {
    description: 'Cercle rouge avec un point rouge au centre',
    shapes: `<circle cx="32" cy="32" r="16" fill="none" stroke="${RED}" stroke-width="3"/><circle cx="32" cy="32" r="5" fill="${RED}"/>`,
  },
}
