import type { Term } from '../../domain/phrase'
import type { Wind } from '../../domain/radioConditions'
import type { ReadbackItem, ReadbackKind } from '../../domain/radioFlight'

// TMA de Lyon, AIP ENR 2.1.
const TRANSITION_ALTITUDE = 5000

const DIGITS = ['zéro', 'unité', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf']

const ALPHABET: Readonly<Record<string, string>> = {
  A: 'Alfa', B: 'Bravo', C: 'Charlie', D: 'Delta', E: 'Echo', F: 'Foxtrot', G: 'Golf', H: 'Hotel', I: 'India',
  J: 'Juliett', K: 'Kilo', L: 'Lima', M: 'Mike', N: 'November', O: 'Oscar', P: 'Papa', Q: 'Quebec', R: 'Romeo',
  S: 'Sierra', T: 'Tango', U: 'Uniform', V: 'Victor', W: 'Whiskey', X: 'X-ray', Y: 'Yankee', Z: 'Zulu',
}

export function digits(figures: string): Term {
  return { written: figures, spoken: spellFigures(figures) }
}

export function letter(name: string): Term {
  return { written: ALPHABET[name]!, spoken: ALPHABET[name]! }
}

export function callsign(registration: string): Term {
  return { written: registration, spoken: spellLetters(registration) }
}

export function shortCallsign(registration: string): Term {
  const short = `${registration.slice(0, 2)}${registration.slice(-2)}`

  return { written: short, spoken: spellLetters(short) }
}

export function qnh(setting: number): Term {
  const said = setting === 1000 ? 'mille' : spellFigures(String(setting))

  return { written: `QNH ${setting}`, spoken: `QNH ${said}` }
}

export function frequency(channel: string): Term {
  const [megahertz, decimals] = channel.split('.') as [string, string]
  const saidDecimals = decimals.endsWith('00') ? decimals.slice(0, 1) : decimals

  return { written: channel, spoken: `${spellFigures(megahertz)} décimale ${spellFigures(saidDecimals)}` }
}

export function wind({ direction, speed }: Wind): Term {
  const threeFigures = String(direction).padStart(3, '0')

  return {
    written: `vent ${threeFigures} degrés ${speed} nœuds`,
    spoken: `vent ${spellFigures(threeFigures)} degrés ${spellFigures(String(speed))} nœuds`,
  }
}

export function altitude(feet: number): Term {
  return { written: `${feet} pieds`, spoken: `${feet} pieds` }
}

export function cruiseLevel(feet: number): Term {
  if (feet <= TRANSITION_ALTITUDE) return altitude(feet)

  const level = String(feet / 100).padStart(3, '0')

  return { written: `niveau de vol ${level}`, spoken: `niveau de vol ${spellFigures(level)}` }
}

export function holdingPoint(name: string): Term {
  return { written: `point d’attente ${name}`, spoken: `point d’attente ${spellMixed(name)}` }
}

export function compassPoint(name: string): Term {
  return { written: name, spoken: spellLetters(name) }
}

export function item(kind: ReadbackKind, said: string): ReadbackItem {
  return { kind, said }
}

function spellFigures(figures: string): string {
  return [...figures].map((figure) => DIGITS[Number(figure)]).join(' ')
}

function spellLetters(letters: string): string {
  return [...letters.replace('-', '')].map((name) => ALPHABET[name]).join(' ')
}

function spellMixed(name: string): string {
  return [...name].map((character) => ALPHABET[character] ?? DIGITS[Number(character)]).join(' ')
}
