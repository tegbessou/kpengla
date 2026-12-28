<script lang="ts">
  import type { Decision, DecisionOption } from '../domain/navigationFlight'

  interface Props {
    decision: Decision
    doneLabel: string
    ondone: (right: boolean) => void
  }

  let { decision, doneLabel, ondone }: Props = $props()

  let taken = $state.raw<DecisionOption>()
  let situationHeading = $state<HTMLElement>()
  let lessonHeading = $state<HTMLElement>()

  $effect(() => {
    const heading = taken ? lessonHeading : situationHeading
    heading?.focus({ preventScroll: !taken })
  })
</script>

<div class="card">
  <h1 bind:this={situationHeading} tabindex="-1">{decision.situation}</h1>
  <ol>
    {#each decision.options as option (option.text)}
      <li>
        <button
          class={['option', { right: taken && option.right, wrong: taken === option && !option.right }]}
          disabled={taken !== undefined}
          onclick={() => (taken = option)}
        >
          <span>{option.text}</span>
          {#if taken && option.right}<strong>Bonne décision</strong>
          {:else if taken === option}<strong>Votre décision</strong>{/if}
        </button>
      </li>
    {/each}
  </ol>

  {#if taken}
    <section>
      <h2 bind:this={lessonHeading} tabindex="-1">{taken.right ? 'Bonne décision.' : 'À revoir.'}</h2>
      <p>{decision.lesson}</p>
      <button class="primary" onclick={() => ondone(taken!.right)}>{doneLabel}</button>
    </section>
  {/if}
</div>

<style>
  .card, section { display: grid; gap: var(--space-3); justify-items: start; width: 100%; }
  h1 { font: 600 var(--text-lead) / 1.4 var(--font-body); text-wrap: pretty; }
  h1:focus, h2:focus { outline: none; box-shadow: none; }

  ol { display: grid; gap: var(--space-2); width: 100%; }
  .option { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: var(--space-1) var(--space-3); width: 100%; padding: var(--space-3); border: 2px solid var(--line); border-radius: var(--radius); background: var(--surface); text-align: left; }
  .option:hover:enabled { border-color: var(--ink); }
  .option:disabled { color: var(--ink); cursor: default; }
  .option strong { font-size: var(--text-small); }
  .right { border-color: var(--right); background: var(--right-ground); }
  .right strong { color: var(--right); }
  .wrong { border-color: var(--wrong); background: var(--wrong-ground); }
  .wrong strong { color: var(--wrong); }
</style>
