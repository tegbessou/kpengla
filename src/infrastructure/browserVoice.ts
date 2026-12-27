import type { Voice } from '../application/voice'
import type { RadioLanguage } from '../domain/radioFlight'

const ACCENTS: Readonly<Record<RadioLanguage, string>> = { fr: 'fr-FR', en: 'en-GB' }
const STOPPED_ON_PURPOSE: readonly SpeechSynthesisErrorCode[] = ['canceled', 'interrupted']

export function browserVoice(synthesis: SpeechSynthesis | undefined): Voice | undefined {
  if (!synthesis) return undefined

  function hush() {
    if (synthesis!.speaking || synthesis!.pending) synthesis!.cancel()
  }

  return {
    hush,

    say(text, language, onfailure) {
      hush()

      const utterance = new SpeechSynthesisUtterance(text)
      const accent = ACCENTS[language]
      const localVoice = synthesis.getVoices().find((voice) => voice.lang.replace('_', '-') === accent)
      utterance.lang = accent
      if (localVoice) utterance.voice = localVoice
      utterance.onerror = ({ error }) => {
        if (!STOPPED_ON_PURPOSE.includes(error)) onfailure()
      }
      synthesis.speak(utterance)
    },
  }
}
