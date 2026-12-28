<script lang="ts">
  import type { Voice } from '../application/voice'
  import { assess, currentExchange, isOver, type RadioFlight, type ReadbackItem } from '../domain/radioFlight'
  import RadioExchangeCard from './RadioExchangeCard.svelte'
  import RadioReport from './RadioReport.svelte'

  interface Props {
    flight: RadioFlight
    voice: Voice | undefined
    onleave: () => void
    onrestart: () => void
  }

  let { flight: departing, voice, onleave, onrestart }: Props = $props()

  // svelte-ignore state_referenced_locally
  let flight = $state.raw(departing)

  const exchange = $derived(currentExchange(flight))
  const position = $derived(flight.replies.length + 1)

  function carryOn(forgotten: readonly ReadbackItem[]) {
    flight = assess(flight, forgotten)
    window.scrollTo({ top: 0 })
  }
</script>

{#if isOver(flight)}
  <RadioReport {flight} onclose={onleave} {onrestart} />
{:else if exchange}
  <main>
    <p class="progress"><strong>Entraînement radio</strong> Échange {position} sur {flight.exchanges.length}</p>
    {#key exchange}
      <RadioExchangeCard
        {exchange}
        language={flight.language}
        {voice}
        hint={position === 1}
        doneLabel={position === flight.exchanges.length ? 'Voir le bilan' : 'Échange suivant'}
        ondone={carryOn}
      />
    {/key}
    <button class="quiet leave" onclick={onleave}>Quitter l’entraînement</button>
  </main>
{/if}

<style>
  main { display: grid; gap: var(--space-3); justify-items: start; max-width: 46rem; margin: 0 auto; padding: var(--space-4) var(--space-3) var(--space-5); }
  .progress { width: 100%; padding-bottom: var(--space-3); border-bottom: 1px solid var(--line); }
  .progress strong { margin-right: var(--space-2); }
  .leave { margin-left: calc(-1 * var(--space-3)); }
</style>
