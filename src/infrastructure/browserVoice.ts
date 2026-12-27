import type { Voice } from '../application/voice'
import type { RadioLanguage } from '../domain/radioFlight'

const ACCENTS: Readonly<Record<RadioLanguage, string>> = { fr: 'fr-FR', en: 'en-GB' }

// Safari seulement, et absent des types de TypeScript.
export interface AudioSession {
  type: string
}

export function browserVoice(synthesis: SpeechSynthesis | undefined, audioSession?: AudioSession): Voice | undefined {
  if (!synthesis) return undefined

  let current: SpeechSynthesisUtterance | undefined

  function hush() {
    current = undefined
    if (audioSession) audioSession.type = 'auto'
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
      utterance.onerror = () => {
        if (utterance === current) onfailure()
      }

      current = utterance
      if (audioSession) audioSession.type = 'playback'
      synthesis.speak(utterance)
    },
  }
}
