<script lang="ts">
  import type { Voice } from './application/voice'
  import { answerExam, handInExam, isExamOverdue, startExam } from './application/mockExam'
  import { beginCalculations, type FleetRepository } from './application/calculationTraining'
  import { beginFuelPlan } from './application/fuelPlanTraining'
  import { beginNavigationTraining } from './application/navigationTraining'
  import { beginRadioFlight } from './application/radioTraining'
  import { answerQuestion, beginFlight, type Progress, type ProgressRepository } from './application/revision'
  import { chosenAircraft, type Fleet } from './domain/aircraft'
  import type { CalculationSeries } from './domain/calculation'
  import type { Exam } from './domain/exam'
  import { examReadiness, isExamOpen, isSubjectOpen } from './domain/examBriefing'
  import type { Flight } from './domain/flight'
  import { nextLeg, type Leg } from './domain/logbook'
  import type { Mastery } from './domain/mastery'
  import { drawConditions } from './domain/radioConditions'
  import type { NavigationFlight } from './domain/navigationFlight'
  import type { RadioFlight } from './domain/radioFlight'
  import { questionsOf, subjectOf, SUBJECTS, type Subject, type Theme } from './domain/question'
  import { weatherOver } from './domain/weather'
  import { navigationCalculations } from './infrastructure/calculations/navigationCalculations'
  import { drawFuelExercise } from './infrastructure/fuel/fuelExercise'
  import { FUEL_RATES } from './infrastructure/fuel/fuelRates'
  import { questionBank } from './infrastructure/questionBank'
  import { valenceNavigation } from './infrastructure/navigation/valenceNavigation'
  import { randomDraw } from './infrastructure/randomDraw'
  import { leVersoudFlight } from './infrastructure/radio/leVersoudFlight'
  import { randomShuffle } from './infrastructure/randomShuffle'
  import AircraftChoice from './ui/AircraftChoice.svelte'
  import Apron from './ui/Apron.svelte'
  import CalculationScreen from './ui/CalculationScreen.svelte'
  import Debriefing from './ui/Debriefing.svelte'
  import ExamReport from './ui/ExamReport.svelte'
  import ExamScreen from './ui/ExamScreen.svelte'
  import FlightScreen from './ui/FlightScreen.svelte'
  import FuelPlanScreen from './ui/FuelPlanScreen.svelte'
  import NavigationScreen from './ui/NavigationScreen.svelte'
  import RadioScreen from './ui/RadioScreen.svelte'

  interface Outing {
    flight: Flight
    leg: Leg
    masteryAtTakeOff: Mastery
  }

  interface Props {
    repository: ProgressRepository
    fleetRepository: FleetRepository
    voice: Voice | undefined
  }

  let { repository, fleetRepository, voice }: Props = $props()

  // svelte-ignore state_referenced_locally
  let progress = $state.raw(repository.load())
  let outing = $state.raw<Outing>()
  let debriefing = $state(false)
  let sittingExam = $state(false)
  let handedInExam = $state.raw<Exam>()
  let radioFlight = $state.raw<RadioFlight>()
  // svelte-ignore state_referenced_locally
  let fleet = $state.raw(fleetRepository.load())
  let choosingAircraft = $state(false)
  let calculations = $state.raw<CalculationSeries>()
  let planningFuel = $state(false)
  let navigation = $state.raw<NavigationFlight>()
  let now = $state.raw(new Date())

  const leg = $derived(nextLeg(progress.logbook))
  const subject = $derived(progress.subject)
  const subjects = $derived(
    SUBJECTS.map((name) => {
      const questions = questionsOf(questionBank, name)

      return { subject: name, open: isSubjectOpen(questionBank, name), weather: weatherOver(questions, progress.mastery, now) }
    }),
  )
  const shownSubject = $derived(outing ? subjectOf(outing.flight.questions[0]!.theme) : subject)
  const subjectWeather = $derived(weatherOver(questionsOf(questionBank, shownSubject), progress.mastery, now))
  const readiness = $derived(examReadiness(questionBank, subject, progress.mastery, now))

  const examUnderWay = $derived(progress.ongoingExam !== undefined)

  $effect(() => {
    if (!examUnderWay) return

    const clock = setInterval(() => {
      now = new Date()
      if (isExamOverdue(progress, now)) handIn()
    }, 1000)
    return () => clearInterval(clock)
  })

  function record(newProgress: Progress) {
    now = new Date()
    progress = newProgress
    repository.save(progress)
  }

  function refresh() {
    now = new Date()
    progress = repository.load()
  }

  function chooseSubject(chosen: Subject) {
    record({ ...progress, subject: chosen })
  }

  function goToExam() {
    now = new Date()
    if (!progress.ongoingExam && !isExamOpen(readiness)) return
    if (!progress.ongoingExam) record(startExam(questionBank, subject, progress, now, randomShuffle))
    sittingExam = true
    window.scrollTo({ top: 0 })
  }

  function answerInExam(questionIndex: number, choiceIndex: number) {
    const on = new Date()
    if (isExamOverdue(progress, on)) return handIn()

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

    return weatherOver(themeQuestions, progress.mastery, now)
  }

  function takeOff() {
    const flight = beginFlight(questionBank, subject, progress, new Date(), randomShuffle)
    outing = { flight, leg, masteryAtTakeOff: progress.mastery }
    window.scrollTo({ top: 0 })
  }

  function answer(choiceIndex: number) {
    if (!outing) return

    const step = answerQuestion(outing.flight, progress, choiceIndex, new Date())
    outing = { ...outing, flight: step.flight }
    record(step.progress)
  }

  function takeTheMicrophone() {
    if (progress.ongoingExam) return backToApron()

    radioFlight = beginRadioFlight(progress, leVersoudFlight(drawConditions(randomDraw)))
    window.scrollTo({ top: 0 })
  }

  function chooseAircraft() {
    choosingAircraft = true
    window.scrollTo({ top: 0 })
  }

  function calculateWith(chosen: Fleet) {
    if (progress.ongoingExam) return backToApron()

    fleet = chosen
    fleetRepository.save(chosen)
    choosingAircraft = false
    calculations = beginCalculations(progress, navigationCalculations(chosenAircraft(chosen), randomDraw, randomShuffle))
    window.scrollTo({ top: 0 })
  }

  function planFuel() {
    planningFuel = true
    window.scrollTo({ top: 0 })
  }

  // La navigation se fait sur le DR400-120, le DR420 de la fiche carburant.
  const navigationAircraft = $derived({ aircraft: fleet.aircraft[0]!, rates: FUEL_RATES[0]! })

  function navigate() {
    if (progress.ongoingExam) return backToApron()

    navigation = beginNavigationTraining(progress, valenceNavigation(navigationAircraft, randomDraw, randomShuffle))
    window.scrollTo({ top: 0 })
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
    radioFlight = undefined
    choosingAircraft = false
    calculations = undefined
    planningFuel = false
    navigation = undefined
    window.scrollTo({ top: 0 })
  }
</script>

<svelte:window onstorage={refresh} />
<svelte:document onvisibilitychange={refresh} />

{#if handedInExam}
  <ExamReport exam={handedInExam} onclose={backToApron} />
{:else if sittingExam && progress.ongoingExam}
  <ExamScreen exam={progress.ongoingExam} {now} onanswer={answerInExam} onhandin={handIn} onleave={backToApron} />
{:else if radioFlight}
  {#key radioFlight}
    <RadioScreen flight={radioFlight} {voice} onleave={backToApron} onrestart={takeTheMicrophone} />
  {/key}
{:else if navigation}
  {#key navigation}
    <NavigationScreen
      flight={navigation}
      aircraft={navigationAircraft.aircraft}
      {voice}
      onleave={backToApron}
      onrestart={navigate}
    />
  {/key}
{:else if planningFuel && !examUnderWay}
  <FuelPlanScreen models={FUEL_RATES} draw={(rates) => beginFuelPlan(progress, drawFuelExercise(rates, randomDraw))} onleave={backToApron} />
{:else if choosingAircraft}
  <AircraftChoice {fleet} onchoose={calculateWith} onleave={backToApron} />
{:else if calculations}
  {#key calculations}
    <CalculationScreen series={calculations} aircraft={chosenAircraft(fleet)} onleave={backToApron} onrestart={() => calculateWith(fleet)} />
  {/key}
{:else if !outing}
  <Apron
    {progress}
    {leg}
    {subjects}
    {subjectWeather}
    {weatherOf}
    {readiness}
    onsubject={chooseSubject}
    ontakeoff={takeOff}
    onexam={goToExam}
    onradio={takeTheMicrophone}
    oncalculate={chooseAircraft}
    onfuelplan={planFuel}
    onnavigate={navigate}
  />
{:else if debriefing}
  <Debriefing {...outing} mastery={progress.mastery} weather={subjectWeather} onclose={backToApron} />
{:else}
  <FlightScreen {...outing} weather={subjectWeather} onanswer={answer} onfinish={debrief} onleave={backToApron} />
{/if}
