<script lang="ts">
  import { completeReplies, forgottenKinds, type RadioFlight } from '../domain/radioFlight'
  import { written } from '../domain/phrase'
  import { READBACK_LABELS } from './labels'

  let { flight, onclose, onrestart }: { flight: RadioFlight; onclose: () => void; onrestart: () => void } = $props()

  let heading = $state<HTMLElement>()

  $effect(() => heading?.focus())

  const complete = $derived(completeReplies(flight))
  const forgotten = $derived(forgottenKinds(flight))
  const incomplete = $derived(flight.replies.filter((reply) => reply.forgotten.length > 0))
</script>

<main>
  <h1 bind:this={heading} tabindex="-1">De retour au parking</h1>
  <p class="score">{complete} {complete > 1 ? 'réponses complètes' : 'réponse complète'} sur {flight.replies.length}.</p>

  {#if forgotten.length > 0}
    <section>
      <h2>Ce que vous oubliez le plus</h2>
      <ul>
        {#each forgotten as { kind, forgotten: missed, expected } (kind)}
          <li><strong>{READBACK_LABELS[kind]}</strong> : {missed} {missed > 1 ? 'oublis' : 'oubli'} sur {expected}</li>
        {/each}
      </ul>
    </section>

    <section>
      <h2>À redire</h2>
      <ul>
        {#each incomplete as { exchange, forgotten: items } (exchange.id)}
          <li>
            <p class="situation">{exchange.situation}</p>
            {#if exchange.heard}<p>{written(exchange.heard)}</p>{/if}
            <p><strong>{written(exchange.reply)}</strong></p>
            <p class="situation">Oublié : {items.map((item) => item.said).join(', ')}</p>
          </li>
        {/each}
      </ul>
    </section>
  {/if}

  <p class="source">
    Fréquences, pistes et points : AIP du SIA en vigueur au 24 décembre 2026. Expressions : SERA, appendice FRA 6, version
    du 17 janvier 2026. Les messages sont inventés. Avant un vol réel, consultez la carte VAC du jour.
  </p>

  <div class="actions">
    <button class="primary" onclick={onrestart}>Refaire un vol</button>
    <button class="quiet" onclick={onclose}>Retour au terrain</button>
  </div>
</main>

<style>
  main { display: grid; gap: var(--space-4); max-width: 46rem; margin: 0 auto; padding: var(--space-4) var(--space-3) var(--space-5); }
  h1 { font: 600 clamp(2rem, 6vw, 3rem) / 1.1 var(--font-title); }
  h1:focus { outline: none; box-shadow: none; }
  .score { font-size: var(--text-lead); }
  li { display: block; padding: var(--space-3) 0; border-bottom: 1px solid var(--line); }
  .situation, .source { color: var(--ink-soft); font-size: var(--text-small); }
  .actions { display: flex; flex-wrap: wrap; gap: var(--space-2); }
</style>
