import type { Level, Theme } from '../domain/question'
import type { Weather } from '../domain/weather'

export const THEME_LABELS: Record<Theme, string> = {
  traffic: 'Priorités et signaux',
  airspace: 'Espaces aériens et VMC',
  procedures: 'Hauteurs, plans de vol et transpondeur',
  licences: 'Licences, médical et documents',
  information: 'Aérodromes et information aéronautique',
  safety: 'Détresse, interception et cadre international',
}

export const LEVEL_LABELS: Record<Level, string> = {
  1: 'Connaître la règle',
  2: 'Appliquer la règle',
  3: 'Déjouer les pièges',
}

export const WEATHER_LABELS: Record<Weather, string> = {
  unknown: 'Pas encore exploré',
  clear: 'Beau temps',
  cloudy: 'Ça se couvre',
  overcast: 'Couvert, à réviser',
}
