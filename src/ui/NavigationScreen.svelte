<script lang="ts">
  import type { Voice } from '../application/voice'
  import type { Aircraft } from '../domain/aircraft'
  import { isEveryValueRight, type GivenValue } from '../domain/calculation'
  import { mistakesIn, type DepartureDecision, type FilledLines } from '../domain/fuelExercise'
  import { completeStep, currentStep, isNavigationOver, type NavigationFlight } from '../domain/navigationFlight'
  import CalculationCard from './CalculationCard.svelte'
  import DecisionCard from './DecisionCard.svelte'
  import FuelSheet from './FuelSheet.svelte'
  import { PHASE_LABELS } from './labels'
  import NavigationReport from './NavigationReport.svelte'
  import RadioExchangeCard from './RadioExchangeCard.svelte'

  interface Props {
    flight: NavigationFlight
    aircraft: Aircraft
    voice: Voice | undefined
    onleave: () => void
    onrestart: () => void
  }

  let { flight: planned, aircraft, voice, onleave, onrestart }: Props = $props()

  // svelte-ignore state_referenced_locally
  let flight = $state.raw(planned)
  let formulasOpen = $state(true)
  let answeredRight = $state(false)
  let mistakes = $state.raw<readonly string[]>([])

  const step = $derived(currentStep(flight))
  const position = $derived(flight.outcomes.length + 1)
  const doneLabel = $derived(position === flight.steps.length ? 'Voir le débriefing' : 'Continuer')
  const firstRadio = $derived(flight.steps.find((candidate) => candidate.type === 'radio'))

  function carryOn(succeeded: boolean) {
    flight = completeStep(flight, succeeded, mistakes)
    answeredRight = false
    mistakes = []
    window.scrollTo({ top: 0 })
  }

  function judgeCalculation(given: readonly GivenValue[]) {
    if (step?.type === 'calculation') answeredRight = isEveryValueRight(step.calculation, given)
  }

  function judgeFuel(filled: FilledLines, decision: DepartureDecision | undefined) {
    if (step?.type !== 'fuel') return

    mistakes = mistakesIn(step.exercise, filled, decision)
    answeredRight = mistakes.length === 0
  }
</script>

{#if isNavigationOver(flight)}
  <NavigationReport {flight} onclose={onleave} {onrestart} />
{:else if step}
  <main>
    <div class="panel">
      <p><strong>{flight.title}</strong></p>
      <p>{PHASE_LABELS[step.phase]}, étape {position} sur {flight.steps.length}</p>
      <progress value={position - 1} max={flight.steps.length} aria-label="Avancement du vol"></progress>
    </div>
    {#if position === 1}<p class="warning">{flight.warning}</p>{/if}
    <p class="title" id="step-title">{step.title}{step.type === 'calculation' ? `. ${aircraft.name}, ${aircraft.cruiseSpeed} kt, ${aircraft.consumption.toLocaleString('fr-FR')} L/h` : ''}</p>

    {#key step}
      {#if step.type === 'radio'}
        <RadioExchangeCard
          exchange={step.exchange}
          language={flight.language}
          {voice}
          hint={step === firstRadio}
          {doneLabel}
          ondone={(forgotten) => carryOn(forgotten.length === 0)}
        />
      {:else if step.type === 'calculation'}
        <CalculationCard
          calculation={step.calculation}
          bind:formulasOpen
          describedBy="step-title"
          {doneLabel}
          onanswer={judgeCalculation}
          ondone={() => carryOn(answeredRight)}
        />
      {:else if step.type === 'decision'}
        <DecisionCard decision={step.decision} {doneLabel} ondone={carryOn} />
      {:else}
        <FuelSheet
          exercise={step.exercise}
          rates={step.rates}
          {doneLabel}
          onanswer={judgeFuel}
          ondone={() => carryOn(answeredRight)}
        />
      {/if}
    {/key}
    <button class="quiet leave" onclick={onleave}>Quitter la navigation</button>
  </main>
{/if}

<style>
  main { display: grid; gap: var(--space-3); justify-items: start; max-width: 46rem; margin: 0 auto; padding: var(--space-4) var(--space-3) var(--space-5); }
  .panel { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-1) var(--space-4); width: 100%; padding-bottom: var(--space-3); border-bottom: 1px solid var(--line); }
  progress { width: 100%; height: 8px; accent-color: var(--ink); }
  .warning { padding: var(--space-3); border-left: 4px solid var(--emphasis); background: var(--surface); font-size: var(--text-small); }
  .title { color: var(--ink-soft); font-size: var(--text-small); }
  .leave { margin-left: calc(-1 * var(--space-3)); }
</style>
