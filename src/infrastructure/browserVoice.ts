import type { Voice } from '../application/voice'

const LANGUAGE = 'fr-FR'

export function browserVoice(synthesis: SpeechSynthesis | undefined): Voice | undefined {
  if (!synthesis) return undefined

  return {
    say(text) {
      synthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = LANGUAGE
      const frenchVoice = synthesis.getVoices().find((voice) => voice.lang.replace('_', '-') === LANGUAGE)
      if (frenchVoice) utterance.voice = frenchVoice
      synthesis.speak(utterance)
    },

    hush() {
      synthesis.cancel()
    },
  }
}
