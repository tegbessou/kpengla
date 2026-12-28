import { mount } from 'svelte'
import App from './App.svelte'
import { browserAircraftRepository } from './infrastructure/browserAircraftRepository'
import { browserProgressRepository } from './infrastructure/browserProgressRepository'
import { browserVoice, type AudioSession } from './infrastructure/browserVoice'
import './ui/tokens.css'

const { audioSession } = navigator as Navigator & { audioSession?: AudioSession }

export default mount(App, {
  target: document.getElementById('app')!,
  props: {
    repository: browserProgressRepository(window.localStorage),
    aircraftRepository: browserAircraftRepository(window.localStorage),
    voice: browserVoice(window.speechSynthesis, audioSession),
  },
})
