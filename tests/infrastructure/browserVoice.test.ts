import { beforeEach, describe, expect, it, vi } from 'vitest'
import { browserVoice } from '../../src/infrastructure/browserVoice'

class FakeUtterance {
  lang = ''
  voice: unknown = null
  onerror: () => void = () => {}
  constructor(readonly text: string) {}
}

function aSynthesis(voices: { lang: string }[] = []) {
  const spoken: FakeUtterance[] = []
  const synthesis = {
    speaking: false,
    pending: false,
    cancel: vi.fn(),
    getVoices: () => voices,
    speak: (utterance: FakeUtterance) => spoken.push(utterance),
  }

  const audioSession = { type: 'auto' }

  return { spoken, audioSession, voice: browserVoice(synthesis as unknown as SpeechSynthesis, audioSession)! }
}

describe('Browser voice', () => {
  beforeEach(() => {
    vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance)
  })

  it('is missing when the browser cannot speak', () => {
    expect(browserVoice(undefined)).toBeUndefined()
  })

  it('asks the phone to play it like music, even in silent mode, then gives the sound back', () => {
    const { audioSession, voice } = aSynthesis()

    voice.say('Bonjour', 'fr', () => {})
    expect(audioSession.type).toBe('playback')

    voice.hush()
    expect(audioSession.type).toBe('auto')
  })

  it('speaks in the language of the flight, whichever way the device writes it', () => {
    const french = { lang: 'fr_FR' }
    const { spoken, voice } = aSynthesis([{ lang: 'en-US' }, french])

    voice.say('Bonjour', 'fr', () => {})

    expect(spoken[0]).toMatchObject({ text: 'Bonjour', lang: 'fr-FR', voice: french })
  })

  it('reports the message it could not say', () => {
    const { spoken, voice } = aSynthesis()
    const onfailure = vi.fn()

    voice.say('Bonjour', 'fr', onfailure)
    spoken[0]!.onerror()

    expect(onfailure).toHaveBeenCalledOnce()
  })

  it('stays quiet about a message replaced or stopped on purpose', () => {
    const { spoken, voice } = aSynthesis()
    const onfailure = vi.fn()

    voice.say('Premier', 'fr', onfailure)
    voice.say('Second', 'fr', onfailure)
    spoken[0]!.onerror()
    voice.hush()
    spoken[1]!.onerror()

    expect(onfailure).not.toHaveBeenCalled()
  })
})
