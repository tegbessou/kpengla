import { mount } from 'svelte'
import App from './App.svelte'
import { browserProgressRepository } from './infrastructure/browserProgressRepository'
import { browserVoice } from './infrastructure/browserVoice'
import './ui/tokens.css'

export default mount(App, {
  target: document.getElementById('app')!,
  props: { repository: browserProgressRepository(window.localStorage), voice: browserVoice(window.speechSynthesis) },
})
