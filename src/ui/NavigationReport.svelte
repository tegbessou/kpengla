<script lang="ts">
  import { stepsToReview, successesIn, type NavigationFlight, type NavigationStep } from '../domain/navigationFlight'
  import { written } from '../domain/phrase'
  import { PHASE_LABELS } from './labels'

  let { flight, onclose, onrestart }: { flight: NavigationFlight; onclose: () => void; onrestart: () => void } = $props()

  let heading = $state<HTMLElement>()

  $effect(() => heading?.focus())

  const scores = $derived((['preparation', 'flight'] as const).map((phase) => ({ phase, ...successesIn(flight, phase) })))
  const toReview = $derived(stepsToReview(flight))

  function lessonsOf(step: NavigationStep): readonly string[] {
    if (step.type === 'radio') return [written(step.exchange.reply), step.exchange.note]
    if (step.type === 'calculation') return step.calculation.method
    if (step.type === 'decision') {
      const goodOne = step.decision.options.find((option) => option.right)!

      return [goodOne.text, step.decision.lesson]
    }

    return ['Refaites cette fiche dans l’exercice « Devis carburant », ligne par ligne.']
  }
</script>

<main>
  <h1 bind:this={heading} tabindex="-1">Débriefing</h1>
  <p class="route">{flight.title}</p>
  <ul class="scores">
    {#each scores as { phase, succeeded, total } (phase)}
      <li><strong>{PHASE_LABELS[phase]}</strong> : {succeeded} sur {total}</li>
    {/each}
  </ul>

  {#if toReview.length > 0}
    <section>
      <h2>À revoir</h2>
      <ul>
        {#each toReview as step (step.id)}
          <li>
            <p><strong>{step.title}</strong></p>
            {#each lessonsOf(step) as lesson (lesson)}<p class="lesson">{lesson}</p>{/each}
          </li>
        {/each}
      </ul>
    </section>
  {:else}
    <p>Tout est juste. Refaites le vol : le vent, l’indicatif et les imprévus changent.</p>
  {/if}

  <p class="source">
    Points, fréquences et espaces aériens : AIP du SIA en vigueur au 24 décembre 2026. Vinay et Saint-Marcellin sont placés
    approximativement. Ce trajet sert à s’entraîner. Avant un vrai vol, préparez-le sur la carte et les VAC du jour, avec votre
    instructeur, surtout la sortie de Grenoble et les altitudes.
  </p>

  <div class="actions">
    <button class="primary" onclick={onrestart}>Refaire la navigation</button>
    <button class="quiet" onclick={onclose}>Retour au terrain</button>
  </div>
</main>

<style>
  main { display: grid; gap: var(--space-4); max-width: 46rem; margin: 0 auto; padding: var(--space-4) var(--space-3) var(--space-5); }
  h1 { font: 600 clamp(2rem, 6vw, 3rem) / 1.1 var(--font-title); }
  h1:focus { outline: none; box-shadow: none; }
  .route, .scores { font-size: var(--text-lead); }
  section li { padding: var(--space-3) 0; border-bottom: 1px solid var(--line); }
  .lesson, .source { color: var(--ink-soft); }
  .source { font-size: var(--text-small); }
  .actions { display: flex; flex-wrap: wrap; gap: var(--space-2); }
</style>
