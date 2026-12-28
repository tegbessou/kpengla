<script lang="ts">
  import {
    acceptedRange,
    isEveryValueRight,
    isRight,
    type AskedValue,
    type Calculation,
    type GivenValue,
    type Unit,
  } from '../domain/calculation'
  import { CALCULATION_LABELS } from './labels'

  interface Props {
    calculation: Calculation
    formulasOpen: boolean
    doneLabel: string
    describedBy?: string
    onanswer: (given: readonly GivenValue[]) => void
    ondone: () => void
  }

  let { calculation, formulasOpen = $bindable(), doneLabel, describedBy, onanswer, ondone }: Props = $props()

  let typed = $state<(number | null)[]>([])
  let given = $state.raw<readonly GivenValue[]>()
  let statementHeading = $state<HTMLElement>()
  let correctionHeading = $state<HTMLElement>()

  $effect(() => {
    const heading = given ? correctionHeading : statementHeading
    heading?.focus({ preventScroll: !given })
  })

  function check(event: SubmitEvent) {
    event.preventDefault()
    correct()
  }

  function correct() {
    given = calculation.asked.map((_, index) => typed[index] ?? undefined)
    onanswer(given)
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
</script>

<div class="card">
  <p class="kind">{CALCULATION_LABELS[calculation.kind]}</p>
  <h1 bind:this={statementHeading} tabindex="-1" aria-describedby={describedBy}>{calculation.statement}</h1>

  <details bind:open={formulasOpen}>
    <summary>Rappel des formules</summary>
    <ul>
      {#each calculation.formulas as formula (formula)}<li>{formula}</li>{/each}
    </ul>
  </details>

  {#if given}
    <section>
      <h2 bind:this={correctionHeading} tabindex="-1">{isEveryValueRight(calculation, given) ? 'Exact.' : 'À revoir.'}</h2>
      <dl>
        {#each calculation.asked as asked, index (asked.label)}
          <div class={isRight(asked, given[index]) ? 'right' : 'wrong'}>
            <dt>{asked.label} : {isRight(asked, given[index]) ? 'juste' : 'à corriger'}</dt>
            <dd>
              <strong>Environ {asked.expected}{symbolOf(asked.unit)}</strong>
              {wordingOf(given[index], asked.unit)}
              <small>{rangeOf(asked)}</small>
            </dd>
          </div>
        {/each}
      </dl>
      <h3>La méthode</h3>
      <ol>
        {#each calculation.method as step (step)}<li>{step}</li>{/each}
      </ol>
      <button class="primary" onclick={ondone}>{doneLabel}</button>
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
</div>

<style>
  .card { display: grid; gap: var(--space-3); justify-items: start; width: 100%; }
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
</style>
