<script lang="ts">
  import type { Aircraft } from '../domain/aircraft'
  import {
    currentCalculation,
    isSeriesOver,
    submitAnswer,
    type CalculationSeries,
    type GivenValue,
  } from '../domain/calculation'
  import CalculationCard from './CalculationCard.svelte'
  import CalculationReport from './CalculationReport.svelte'

  interface Props {
    series: CalculationSeries
    aircraft: Aircraft
    onleave: () => void
    onrestart: () => void
  }

  let { series: starting, aircraft, onleave, onrestart }: Props = $props()

  // svelte-ignore state_referenced_locally
  let series = $state.raw(starting)
  let correcting = $state(false)
  let secondsWatched = $state(0)
  let formulasOpen = $state(true)

  const calculation = $derived(correcting ? series.answers.at(-1)!.calculation : currentCalculation(series))
  const position = $derived(correcting ? series.answers.length : series.answers.length + 1)

  $effect(() => {
    if (correcting) return

    const clock = setInterval(() => {
      if (!document.hidden) secondsWatched += 1
    }, 1000)
    return () => clearInterval(clock)
  })

  function correct(given: readonly GivenValue[]) {
    series = submitAnswer(series, given, secondsWatched)
    correcting = true
  }

  function carryOn() {
    correcting = false
    secondsWatched = 0
    window.scrollTo({ top: 0 })
  }

  function clockOf(elapsed: number): string {
    return `${Math.floor(elapsed / 60)} min ${String(elapsed % 60).padStart(2, '0')} s`
  }
</script>

{#if !correcting && isSeriesOver(series)}
  <CalculationReport {series} onclose={onleave} {onrestart} />
{:else if calculation}
  <main>
    <div class="panel">
      <p><strong>{aircraft.name}</strong> {aircraft.cruiseSpeed} kt, {aircraft.consumption.toLocaleString('fr-FR')} L/h</p>
      <p>Calcul {position} sur {series.calculations.length}</p>
      <p class="clock">{clockOf(secondsWatched)}</p>
    </div>
    {#key calculation}
      <CalculationCard
        {calculation}
        bind:formulasOpen
        doneLabel={isSeriesOver(series) ? 'Voir le bilan' : 'Calcul suivant'}
        onanswer={correct}
        ondone={carryOn}
      />
    {/key}
    <button class="quiet leave" onclick={onleave}>Quitter l’entraînement</button>
  </main>
{/if}

<style>
  main { display: grid; gap: var(--space-3); justify-items: start; max-width: 46rem; margin: 0 auto; padding: var(--space-4) var(--space-3) var(--space-5); }
  .panel { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-1) var(--space-4); width: 100%; padding-bottom: var(--space-3); border-bottom: 1px solid var(--line); }
  .clock { font-variant-numeric: tabular-nums; }
  .leave { margin-left: calc(-1 * var(--space-3)); }
</style>
