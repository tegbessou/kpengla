<script lang="ts">
  import type { Voice } from '../application/voice'
  import { spoken, written, type Phrase } from '../domain/phrase'
  import { assess, currentExchange, isOver, type RadioFlight, type ReadbackItem } from '../domain/radioFlight'
  import { READBACK_LABELS } from './labels'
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
  let messageShown = $state(false)
  let replyShown = $state(false)
  let remembered = $state.raw<readonly ReadbackItem[]>([])
  let situationHeading = $state<HTMLElement>()
  let replyHeading = $state<HTMLElement>()
  let messageText = $state<HTMLElement>()

  const exchange = $derived(currentExchange(flight))
  const hearable = $derived(voice !== undefined)

  $effect(() => {
    const heading = replyShown ? replyHeading : situationHeading
    heading?.focus({ preventScroll: !replyShown })
  })

  $effect(() => {
    if (messageShown) messageText?.focus()
  })

  $effect(() => () => voice?.hush())

  function listenTo(message: Phrase, onfailure: () => void) {
    voice?.say(spoken(message), flight.language, onfailure)
  }

  function showReply() {
    voice?.hush()
    replyShown = true
  }

  function toggle(item: ReadbackItem) {
    remembered = remembered.includes(item) ? remembered.filter((other) => other !== item) : [...remembered, item]
  }

  function carryOn() {
    if (!exchange) return

    voice?.hush()
    flight = assess(flight, exchange.items.filter((item) => !remembered.includes(item)))
    remembered = []
    messageShown = false
    replyShown = false
    window.scrollTo({ top: 0 })
  }
</script>

{#if isOver(flight)}
  <RadioReport {flight} onclose={onleave} {onrestart} />
{:else if exchange}
  <main>
    <p class="progress"><strong>Entraînement radio</strong> Échange {flight.replies.length + 1} sur {flight.exchanges.length}</p>

    <h1 bind:this={situationHeading} tabindex="-1">{exchange.situation}</h1>

    {#if exchange.heard}
      <div class="message">
        {#if hearable}
          <button class="primary" onclick={() => listenTo(exchange.heard!, () => (messageShown = true))}>Écouter le message</button>
        {/if}
        {#if messageShown || replyShown || !hearable}
          <p class="text" bind:this={messageText} tabindex="-1">{written(exchange.heard)}</p>
        {:else}
          <button class="quiet" onclick={() => (messageShown = true)}>Afficher le texte</button>
        {/if}
        {#if hearable && flight.replies.length === 0}
          <p class="note">Rien entendu ? Montez le volume et désactivez le mode silencieux du téléphone.</p>
        {/if}
      </div>
    {/if}

    {#if replyShown}
      <section>
        <h2 bind:this={replyHeading} tabindex="-1">Réponse attendue</h2>
        <p class="text">{written(exchange.reply)}</p>
        {#if hearable}<button class="quiet" onclick={() => listenTo(exchange.reply, () => {})}>Écouter la réponse</button>{/if}

        <fieldset>
          <legend>Cochez ce que vous avez dit ou noté</legend>
          <button class="quiet" onclick={() => (remembered = exchange.items)}>J’ai tout dit</button>
          {#each exchange.items as item (item)}
            <label>
              <input type="checkbox" checked={remembered.includes(item)} onchange={() => toggle(item)} />
              <span>{READBACK_LABELS[item.kind]} : <strong>{item.said}</strong></span>
            </label>
          {/each}
        </fieldset>

        <p class="note">{exchange.note}</p>
        <button class="primary" onclick={carryOn}>
          {flight.replies.length + 1 === flight.exchanges.length ? 'Voir le bilan' : 'Échange suivant'}
        </button>
      </section>
    {:else}
      <p class="prompt">{exchange.writtenDown ? 'Notez les informations utiles.' : 'Parlez à voix haute, comme au micro.'}</p>
      <button class="primary" onclick={showReply}>Voir la réponse attendue</button>
    {/if}

    <button class="quiet leave" onclick={onleave}>Quitter l’entraînement</button>
  </main>
{/if}

<style>
  main { display: grid; gap: var(--space-3); justify-items: start; max-width: 46rem; margin: 0 auto; padding: var(--space-4) var(--space-3) var(--space-5); }
  .progress { width: 100%; padding-bottom: var(--space-3); border-bottom: 1px solid var(--line); }
  .progress strong { margin-right: var(--space-2); }
  h1 { font: 600 var(--text-lead) / 1.4 var(--font-body); text-wrap: pretty; }
  h1:focus, h2:focus, .text:focus { outline: none; box-shadow: none; }

  .message, section { display: grid; gap: var(--space-3); justify-items: start; width: 100%; }
  .text { width: 100%; padding: var(--space-3); border-left: 4px solid var(--emphasis); background: var(--surface); font-size: var(--text-lead); line-height: 1.4; }
  .prompt { font-size: var(--text-lead); }

  fieldset { display: grid; gap: var(--space-1); justify-items: start; width: 100%; min-width: 0; margin: 0; padding: 0; border: 0; }
  legend { margin-bottom: var(--space-2); padding: 0; font-weight: 600; }
  label { display: flex; align-items: center; gap: var(--space-3); width: 100%; min-height: var(--touch); cursor: pointer; }
  input { flex: none; width: 24px; height: 24px; accent-color: var(--ink); }

  .note { color: var(--ink-soft); }
  .message .quiet, section .quiet, .leave { margin-left: calc(-1 * var(--space-3)); }
</style>
