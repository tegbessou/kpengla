<script lang="ts">
  import {
    averageSeconds,
    isAnsweredRight,
    missedKinds,
    rightCalculations,
    type CalculationSeries,
  } from '../domain/calculation'
  import { CALCULATION_LABELS } from './labels'

  let { series, onclose, onrestart }: { series: CalculationSeries; onclose: () => void; onrestart: () => void } = $props()

  let heading = $state<HTMLElement>()

  $effect(() => heading?.focus())

  const right = $derived(rightCalculations(series))
  const missed = $derived(missedKinds(series))
  const toRedo = $derived(series.answers.filter((answer) => !isAnsweredRight(answer)))
</script>

<main>
  <h1 bind:this={heading} tabindex="-1">Calculs terminés</h1>
  <p class="score">
    {right} {right > 1 ? 'calculs exacts' : 'calcul exact'} sur {series.answers.length}, en {averageSeconds(series)} secondes en moyenne.
  </p>

  {#if missed.length > 0}
    <section>
      <h2>À retravailler</h2>
      <ul>
        {#each missed as { kind, missed: count, asked } (kind)}
          <li><strong>{CALCULATION_LABELS[kind]}</strong> : {count} {count > 1 ? 'erreurs' : 'erreur'} sur {asked}</li>
        {/each}
      </ul>
    </section>

    <section>
      <h2>La méthode, pas à pas</h2>
      <ul>
        {#each toRedo as { calculation } (calculation)}
          <li>
            <p><strong>{calculation.statement}</strong></p>
            {#each calculation.method as step (step)}<p class="step">{step}</p>{/each}
          </li>
        {/each}
      </ul>
    </section>
  {/if}

  <div class="actions">
    <button class="primary" onclick={onrestart}>Refaire une série</button>
    <button class="quiet" onclick={onclose}>Retour au terrain</button>
  </div>
</main>

<style>
  main { display: grid; gap: var(--space-4); max-width: 46rem; margin: 0 auto; padding: var(--space-4) var(--space-3) var(--space-5); }
  h1 { font: 600 clamp(2rem, 6vw, 3rem) / 1.1 var(--font-title); }
  h1:focus { outline: none; box-shadow: none; }
  .score { font-size: var(--text-lead); }
  li { padding: var(--space-3) 0; border-bottom: 1px solid var(--line); }
  .step { color: var(--ink-soft); }
  .actions { display: flex; flex-wrap: wrap; gap: var(--space-2); }
</style>
