import type { RadioLanguage } from '../domain/radioFlight'

export interface Voice {
  say(text: string, language: RadioLanguage, onfailure: () => void): void
  hush(): void
}
