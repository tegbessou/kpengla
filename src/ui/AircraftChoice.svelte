<script lang="ts">
  import { canCalculateWith, CONSUMPTIONS, CRUISE_SPEEDS, type Aircraft, type Fleet } from '../domain/aircraft'

  interface Props {
    fleet: Fleet
    onchoose: (fleet: Fleet) => void
    onleave: () => void
  }

  interface Draft {
    name: string
    cruiseSpeed: number | null
    consumption: number | null
  }

  let { fleet, onchoose, onleave }: Props = $props()

  // svelte-ignore state_referenced_locally
  let drafts = $state<Draft[]>(fleet.aircraft.map((aircraft) => ({ ...aircraft })))
  // svelte-ignore state_referenced_locally
  let chosen = $state(fleet.chosen)
  let heading = $state<HTMLElement>()

  const draft = $derived(drafts.find(({ name }) => name === chosen)!)

  $effect(() => heading?.focus())

  function aircraftFrom({ name, cruiseSpeed, consumption }: Draft): Aircraft {
    return { name, cruiseSpeed: cruiseSpeed ?? NaN, consumption: consumption ?? NaN }
  }

  function start(event: SubmitEvent) {
    event.preventDefault()
    if (!canCalculateWith(aircraftFrom(draft))) return

    const aircraft = fleet.aircraft.map((known, index) => {
      const corrected = aircraftFrom(drafts[index]!)

      return canCalculateWith(corrected) ? corrected : known
    })
    onchoose({ aircraft, chosen })
  }
</script>

<main>
  <h1 bind:this={heading} tabindex="-1">Votre avion</h1>

  <form onsubmit={start}>
    <fieldset>
      <legend>Modèle</legend>
      {#each drafts as { name } (name)}
        <label class={{ chosen: name === chosen }}>
          <input type="radio" name="aircraft" checked={name === chosen} onchange={() => (chosen = name)} />
          <span>{name}</span>
        </label>
      {/each}
    </fieldset>

    <div class="figures">
      <label>
        Vitesse propre en croisière (kt)
        <input type="number" inputmode="numeric" min={CRUISE_SPEEDS.slowest} max={CRUISE_SPEEDS.fastest} required bind:value={draft.cruiseSpeed} />
      </label>
      <label>
        Consommation (L/h)
        <input type="number" inputmode="decimal" step="any" min={CONSUMPTIONS.lowest} max={CONSUMPTIONS.highest} required bind:value={draft.consumption} />
      </label>
    </div>

    <p>
      Calculez de tête, une valeur approchée suffit. Pour l’essence, l’arrondi doit rester prudent : jamais moins que le
      nécessaire.
    </p>

    <p class="note">
      Chiffres du constructeur à 75 % de puissance et 8 000 ft pour le 120 et le 180, d’un aéroclub pour le 140B. Plus bas, votre
      avion ira sans doute moins vite. Corrigez-les avec ceux de votre club : ils seront gardés pour chaque avion, sur cet
      appareil. Pour un vrai vol, prenez ceux du manuel de vol.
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
