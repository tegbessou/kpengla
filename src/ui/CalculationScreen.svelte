<script lang="ts">
  import type { Aircraft } from '../domain/aircraft'
  import {
    acceptedRange,
    currentCalculation,
    isAnsweredRight,
    isRight,
    isSeriesOver,
    submitAnswer,
    type AskedValue,
    type CalculationSeries,
    type GivenValue,
    type Unit,
  } from '../domain/calculation'
  import CalculationReport from './CalculationReport.svelte'
  import { CALCULATION_LABELS } from './labels'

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
  let typed = $state<(number | null)[]>([])
  let secondsWatched = $state(0)
  let formulasOpen = $state(true)
  let statementHeading = $state<HTMLElement>()
  let correctionHeading = $state<HTMLElement>()

  const answer = $derived(correcting ? series.answers.at(-1) : undefined)
  const calculation = $derived(answer?.calculation ?? currentCalculation(series))
  const position = $derived(correcting ? series.answers.length : series.answers.length + 1)
  const seconds = $derived(answer?.seconds ?? secondsWatched)

  $effect(() => {
    if (correcting) return

    const clock = setInterval(() => {
      if (!document.hidden) secondsWatched += 1
    }, 1000)
    return () => clearInterval(clock)
  })

  $effect(() => {
    const heading = correcting ? correctionHeading : statementHeading
    heading?.focus({ preventScroll: !correcting })
  })

  function check(event: SubmitEvent) {
    event.preventDefault()
    correct()
  }

  function correct() {
    if (!calculation) return

    const given = calculation.asked.map((_, index): GivenValue => typed[index] ?? undefined)
    series = submitAnswer(series, given, seconds)
    correcting = true
  }

  function carryOn() {
    correcting = false
    typed = []
    secondsWatched = 0
    window.scrollTo({ top: 0 })
  }

  function symbolOf(unit: Unit): string {
    return unit === '°' ? unit : ` ${unit}`
  }

  function rangeOf(asked: AskedValue): string {
    if (asked.unit === '°') return `Accepté à ${asked.above}° près`

    const { from, to } = acceptedRange(asked)
    return `Accepté de ${from} à ${to} ${asked.unit}`
  }

  function wordingOf(given: GivenValue, unit: Unit): string {
    return given === undefined ? 'Pas de réponse' : `Votre réponse : ${given.toLocaleString('fr-FR')}${symbolOf(unit)}`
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
      <p class="clock">{clockOf(seconds)}</p>
    </div>

    <p class="kind">{CALCULATION_LABELS[calculation.kind]}</p>
    <h1 bind:this={statementHeading} tabindex="-1">{calculation.statement}</h1>

    <details bind:open={formulasOpen}>
      <summary>Rappel des formules</summary>
      <ul>
        {#each calculation.formulas as formula (formula)}<li>{formula}</li>{/each}
      </ul>
    </details>

    {#if answer}
      <section>
        <h2 bind:this={correctionHeading} tabindex="-1">{isAnsweredRight(answer) ? 'Exact.' : 'À revoir.'}</h2>
        <dl>
          {#each calculation.asked as asked, index (asked.label)}
            <div class={isRight(asked, answer.given[index]) ? 'right' : 'wrong'}>
              <dt>{asked.label} : {isRight(asked, answer.given[index]) ? 'juste' : 'à corriger'}</dt>
              <dd>
                <strong>Environ {asked.expected}{symbolOf(asked.unit)}</strong>
                {wordingOf(answer.given[index], asked.unit)}
                <small>{rangeOf(asked)}</small>
              </dd>
            </div>
          {/each}
        </dl>
        <h3>La méthode</h3>
        <ol>
          {#each calculation.method as step (step)}<li>{step}</li>{/each}
        </ol>
        <button class="primary" onclick={carryOn}>{isSeriesOver(series) ? 'Voir le bilan' : 'Calcul suivant'}</button>
      </section>
    {:else}
      <form onsubmit={check}>
        <div class="answers">
          {#each calculation.asked as asked, index (asked.label)}
            <label>
              {asked.label} ({asked.unit})
              <input type="number" inputmode="decimal" step="any" autocomplete="off" required bind:value={typed[index]} />
            </label>
          {/each}
        </div>
        <div class="actions">
          <button class="primary">Valider</button>
          <button type="button" class="quiet" onclick={correct}>Je ne sais pas, voir la méthode</button>
        </div>
      </form>
    {/if}

    <button class="quiet leave" onclick={onleave}>Quitter l’entraînement</button>
  </main>
{/if}

<style>
  main { display: grid; gap: var(--space-3); justify-items: start; max-width: 46rem; margin: 0 auto; padding: var(--space-4) var(--space-3) var(--space-5); }
  .panel { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-1) var(--space-4); width: 100%; padding-bottom: var(--space-3); border-bottom: 1px solid var(--line); }
  .clock { font-variant-numeric: tabular-nums; }
  .kind { color: var(--ink-soft); font-size: var(--text-small); }
  h1 { font: 600 var(--text-lead) / 1.4 var(--font-body); text-wrap: pretty; }
  h1:focus, h2:focus { outline: none; box-shadow: none; }

  details { width: 100%; padding: 0 var(--space-3); border-left: 4px solid var(--emphasis); background: var(--surface); }
  summary { display: flex; align-items: center; min-height: var(--touch); font-weight: 600; cursor: pointer; }
  summary::before { content: '+'; width: 1.5rem; }
  details[open] summary::before { content: '−'; }
  details li { padding-bottom: var(--space-2); }

  form, section { display: grid; gap: var(--space-3); justify-items: start; width: 100%; }
  .answers, .actions { display: flex; flex-wrap: wrap; gap: var(--space-3); }
  label { display: grid; gap: var(--space-1); font-weight: 600; }
  input { width: 9rem; min-height: var(--touch); padding: var(--space-2) var(--space-3); border: 2px solid var(--line); border-radius: var(--radius); background: var(--surface); color: inherit; font: 600 var(--text-lead) / 1 var(--font-body); }

  dl { display: grid; gap: var(--space-2); width: 100%; }
  dl div { padding: var(--space-2) var(--space-3); border: 2px solid; border-radius: var(--radius); }
  dd strong, dd small { display: block; }
  dd small { font-size: var(--text-small); }
  .right { border-color: var(--right); background: var(--right-ground); }
  .wrong { border-color: var(--wrong); background: var(--wrong-ground); }
  ol { display: grid; gap: var(--space-2); padding-left: var(--space-4); list-style: decimal; }
  .leave { margin-left: calc(-1 * var(--space-3)); }
</style>
