<script lang="ts">
  import { answerExam, handInExam, startExam } from './application/mockExam'
  import { answerQuestion, beginFlight, type Progress, type ProgressRepository } from './application/revision'
  import { isTimeUp, type Exam } from './domain/exam'
  import { examReadiness } from './domain/examBriefing'
  import type { Flight } from './domain/flight'
  import { nextLeg, type Leg } from './domain/logbook'
  import type { Mastery } from './domain/mastery'
  import type { Theme } from './domain/question'
  import { weatherOver } from './domain/weather'
  import { questionBank } from './infrastructure/questionBank'
  import { randomShuffle } from './infrastructure/randomShuffle'
  import Apron from './ui/Apron.svelte'
  import Debriefing from './ui/Debriefing.svelte'
  import ExamReport from './ui/ExamReport.svelte'
  import ExamScreen from './ui/ExamScreen.svelte'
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
  let sittingExam = $state(false)
  let handedInExam = $state.raw<Exam>()
  let now = $state.raw(new Date())

  const leg = $derived(nextLeg(progress.logbook))
  const overallWeather = $derived(weatherOver(questionBank, progress.mastery, new Date()))

  const readiness = $derived(examReadiness(questionBank, progress.mastery, new Date()))

  $effect(() => {
    if (!progress.ongoingExam) return

    const clock = setInterval(() => {
      now = new Date()
      if (progress.ongoingExam && isTimeUp(progress.ongoingExam, now)) handIn()
    }, 1000)
    return () => clearInterval(clock)
  })

  function record(newProgress: Progress) {
    progress = newProgress
    repository.save(progress)
  }

  function goToExam() {
    now = new Date()
    if (!progress.ongoingExam) record(startExam(questionBank, progress, now, randomShuffle))
    sittingExam = true
    window.scrollTo({ top: 0 })
  }

  function answerInExam(questionIndex: number, choiceIndex: number) {
    const on = new Date()
    if (progress.ongoingExam && isTimeUp(progress.ongoingExam, on)) return handIn()

    record(answerExam(progress, questionIndex, choiceIndex, on))
  }

  function handIn() {
    const handedIn = handInExam(progress, new Date())
    record(handedIn.progress)
    handedInExam = handedIn.exam
    sittingExam = false
    window.scrollTo({ top: 0 })
  }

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
    record(step.progress)
  }

  function debrief() {
    debriefing = true
    window.scrollTo({ top: 0 })
  }

  function backToApron() {
    outing = undefined
    debriefing = false
    sittingExam = false
    handedInExam = undefined
    window.scrollTo({ top: 0 })
  }
</script>

{#if handedInExam}
  <ExamReport exam={handedInExam} onclose={backToApron} />
{:else if sittingExam && progress.ongoingExam}
  <ExamScreen exam={progress.ongoingExam} {now} onanswer={answerInExam} onhandin={handIn} onleave={backToApron} />
{:else if !outing}
  <Apron {progress} {leg} {overallWeather} {weatherOf} {readiness} ontakeoff={takeOff} onexam={goToExam} />
{:else if debriefing}
  <Debriefing {...outing} mastery={progress.mastery} weather={overallWeather} onclose={backToApron} />
{:else}
  <FlightScreen {...outing} weather={overallWeather} onanswer={answer} onfinish={debrief} onleave={backToApron} />
{/if}
