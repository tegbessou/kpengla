<script lang="ts">
  import { answerQuestion, beginFlight, type ProgressRepository } from './application/revision'
  import type { Flight } from './domain/flight'
  import { nextLeg, type Leg } from './domain/logbook'
  import type { Mastery } from './domain/mastery'
  import type { Theme } from './domain/question'
  import { weatherOver } from './domain/weather'
  import { questionBank } from './infrastructure/questionBank'
  import { randomShuffle } from './infrastructure/randomShuffle'
  import Apron from './ui/Apron.svelte'
  import Debriefing from './ui/Debriefing.svelte'
  import FlightScreen from './ui/FlightScreen.svelte'

  interface Outing {
    flight: Flight
    leg: Leg
    masteryAtTakeOff: Mastery
  }

  let { repository }: { repository: ProgressRepository } = $props()

  // svelte-ignore state_referenced_locally
  let progress = $state.raw(repository.load())
  let outing = $state.raw<Outing>()
  let debriefing = $state(false)

  const leg = $derived(nextLeg(progress.logbook))
  const overallWeather = $derived(weatherOver(questionBank, progress.mastery, new Date()))
  const weatherByTheme = $derived({
    traffic: weatherOf('traffic'),
    airspace: weatherOf('airspace'),
    procedures: weatherOf('procedures'),
  })

  function weatherOf(theme: Theme) {
    const themeQuestions = questionBank.filter((question) => question.theme === theme)

    return weatherOver(themeQuestions, progress.mastery, new Date())
  }

  function takeOff() {
    const flight = beginFlight(questionBank, progress, new Date(), randomShuffle)
    outing = { flight, leg, masteryAtTakeOff: progress.mastery }
    window.scrollTo({ top: 0 })
  }

  function answer(choiceIndex: number) {
    if (!outing) return

    const step = answerQuestion(outing.flight, progress, choiceIndex, new Date())
    outing = { ...outing, flight: step.flight }
    progress = step.progress
    repository.save(progress)
  }

  function debrief() {
    debriefing = true
    window.scrollTo({ top: 0 })
  }

  function backToApron() {
    outing = undefined
    debriefing = false
    window.scrollTo({ top: 0 })
  }
</script>

{#if !outing}
  <Apron {progress} {leg} {overallWeather} {weatherByTheme} ontakeoff={takeOff} />
{:else if debriefing}
  <Debriefing {...outing} mastery={progress.mastery} weather={overallWeather} onclose={backToApron} />
{:else}
  <FlightScreen {...outing} weather={overallWeather} onanswer={answer} onfinish={debrief} onleave={backToApron} />
{/if}
