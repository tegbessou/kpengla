<script lang="ts">
  import type { FuelExercise } from '../domain/fuelExercise'
  import type { AircraftRates } from '../domain/fuelPlan'
  import FuelSheet from './FuelSheet.svelte'

  interface Props {
    models: readonly AircraftRates[]
    draw: (rates: AircraftRates) => FuelExercise
    onleave: () => void
  }

  let { models, draw, onleave }: Props = $props()

  // svelte-ignore state_referenced_locally
  let rates = $state.raw(models[0]!)
  let exercise = $state.raw<FuelExercise>()
  let heading = $state<HTMLElement>()

  $effect(() => heading?.focus())

  function takeAFlight() {
    exercise = draw(rates)
    window.scrollTo({ top: 0 })
  }

  function perMinute(rate: number): string {
    return `${rate.toLocaleString('fr-FR')} L/min`
  }
</script>

<main>
  {#if !exercise}
    <h1 bind:this={heading} tabindex="-1">Devis carburant</h1>
    <p>Recevez un vol, remplissez la fiche en litres, puis décidez si vous partez. Une fiche vaut pour une seule branche.</p>
    <fieldset>
      <legend>Avion</legend>
      {#each models as model (model.name)}
        <label class={['model', { chosen: model === rates }]}>
          <input type="radio" name="aircraft" checked={model === rates} onchange={() => (rates = model)} />
          <span><strong>{model.name}</strong><small>Croisière {perMinute(model.cruise)}, attente {perMinute(model.holding)}</small></span>
        </label>
      {/each}
    </fieldset>
    <p class="note">
      Consommations indicatives, en croisière à 75 % de puissance. Pour un vrai vol, prenez celles de votre avion et faites
      relire votre devis à votre instructeur. La fiche n’a pas de ligne pour le roulage : demandez-lui comment le compter.
    </p>
    <div class="actions">
      <button class="primary" onclick={takeAFlight}>Recevoir un vol</button>
      <button class="quiet" onclick={onleave}>Retour au terrain</button>
    </div>
  {:else}
    {#key exercise}
      <FuelSheet {exercise} {rates} doneLabel="Un autre vol" ondone={takeAFlight} />
    {/key}
    <button class="quiet leave" onclick={onleave}>Quitter l’entraînement</button>
  {/if}
</main>

<style>
  main { display: grid; gap: var(--space-3); max-width: 46rem; margin: 0 auto; padding: var(--space-4) var(--space-3) var(--space-5); }
  h1 { font: 600 clamp(2rem, 6vw, 3rem) / 1.1 var(--font-title); }
  h1:focus { outline: none; box-shadow: none; }
  .note, small { color: var(--ink-soft); font-size: var(--text-small); }
  small { display: block; line-height: 1.3; }
  fieldset { display: grid; gap: var(--space-2); min-width: 0; margin: 0; padding: 0; border: 0; }
  legend { margin-bottom: var(--space-2); padding: 0; font: 600 var(--text-lead) / 1.2 var(--font-body); }
  .model { position: relative; display: flex; align-items: center; min-height: var(--touch); padding: var(--space-2) var(--space-3); border: 2px solid var(--line); border-radius: var(--radius); background: var(--surface); cursor: pointer; }
  .model.chosen { border-color: var(--ink); box-shadow: inset 0 0 0 1px var(--ink); }
  .model:has(:focus-visible) { outline: 3px solid var(--emphasis); outline-offset: 2px; }
  .model input { position: absolute; opacity: 0; }
  .actions { display: flex; flex-wrap: wrap; gap: var(--space-2); }
  .leave { justify-self: start; margin-left: calc(-1 * var(--space-3)); }
</style>
