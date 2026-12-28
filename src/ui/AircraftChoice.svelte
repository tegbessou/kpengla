<script lang="ts">
  import { canCalculateWith, CONSUMPTIONS, CRUISE_SPEEDS, type Aircraft } from '../domain/aircraft'

  interface Props {
    aircraft: Aircraft
    models: readonly Aircraft[]
    onchoose: (aircraft: Aircraft) => void
    onleave: () => void
  }

  let { aircraft, models, onchoose, onleave }: Props = $props()

  // svelte-ignore state_referenced_locally
  let name = $state(aircraft.name)
  // svelte-ignore state_referenced_locally
  let cruiseSpeed = $state<number | null>(aircraft.cruiseSpeed)
  // svelte-ignore state_referenced_locally
  let consumption = $state<number | null>(aircraft.consumption)
  let heading = $state<HTMLElement>()

  const chosen = $derived({ name, cruiseSpeed: cruiseSpeed ?? NaN, consumption: consumption ?? NaN })
  const ready = $derived(canCalculateWith(chosen))

  $effect(() => heading?.focus())

  function take(model: Aircraft) {
    name = model.name
    cruiseSpeed = model.cruiseSpeed
    consumption = model.consumption
  }

  function start(event: SubmitEvent) {
    event.preventDefault()
    if (ready) onchoose(chosen)
  }
</script>

<main>
  <h1 bind:this={heading} tabindex="-1">Votre avion</h1>

  <form onsubmit={start}>
    <fieldset>
      <legend>Modèle</legend>
      {#each models as model (model.name)}
        <label class={{ chosen: model.name === name }}>
          <input type="radio" name="aircraft" checked={model.name === name} onchange={() => take(model)} />
          <span>{model.name}</span>
        </label>
      {/each}
    </fieldset>

    <div class="figures">
      <label>
        Vitesse de croisière (kt)
        <input type="number" inputmode="numeric" min={CRUISE_SPEEDS.slowest} max={CRUISE_SPEEDS.fastest} required bind:value={cruiseSpeed} />
      </label>
      <label>
        Consommation (L/h)
        <input type="number" inputmode="decimal" step="any" min={CONSUMPTIONS.lowest} max={CONSUMPTIONS.highest} required bind:value={consumption} />
      </label>
    </div>

    <p>Calculez de tête : une réponse à 10 % près est acceptée, ou à 2° près pour une dérive ou un cap.</p>

    <p class="note">
      Ces chiffres viennent du constructeur ou d’un aéroclub. Corrigez-les avec ceux de votre club : ils seront gardés sur cet
      appareil. Pour un vrai vol, prenez ceux du manuel de vol de votre avion.
    </p>

    <div class="actions">
      <button class="primary">Commencer les calculs</button>
      <button type="button" class="quiet" onclick={onleave}>Retour au terrain</button>
    </div>
  </form>
</main>

<style>
  main, form { display: grid; gap: var(--space-4); }
  main { max-width: 46rem; margin: 0 auto; padding: var(--space-4) var(--space-3) var(--space-5); }
  h1 { font: 600 clamp(2rem, 6vw, 3rem) / 1.1 var(--font-title); }
  h1:focus { outline: none; box-shadow: none; }

  fieldset { display: flex; flex-wrap: wrap; gap: var(--space-2); min-width: 0; margin: 0; padding: 0; border: 0; }
  legend { margin-bottom: var(--space-2); padding: 0; font-weight: 600; }
  fieldset label { position: relative; display: flex; align-items: center; min-height: var(--touch); padding: var(--space-2) var(--space-3); border: 2px solid var(--line); border-radius: var(--radius); background: var(--surface); cursor: pointer; }
  fieldset label.chosen { border-color: var(--ink); box-shadow: inset 0 0 0 1px var(--ink); font-weight: 600; }
  fieldset label:has(:focus-visible) { outline: 3px solid var(--emphasis); outline-offset: 2px; }
  fieldset input { position: absolute; opacity: 0; }

  .figures { display: flex; flex-wrap: wrap; gap: var(--space-3); }
  .figures label { display: grid; gap: var(--space-1); font-weight: 600; }
  .figures input { width: 9rem; min-height: var(--touch); padding: var(--space-2) var(--space-3); border: 2px solid var(--line); border-radius: var(--radius); background: var(--surface); color: inherit; font: 600 var(--text-lead) / 1 var(--font-body); }
  .note { color: var(--ink-soft); font-size: var(--text-small); }
  .actions { display: flex; flex-wrap: wrap; gap: var(--space-2); }
</style>
