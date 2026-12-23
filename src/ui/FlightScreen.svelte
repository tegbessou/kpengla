<script lang="ts">
  import { currentQuestion, FULL_TANK, QUESTIONS_PER_FLIGHT, type Flight } from '../domain/flight'
  import { annotate } from '../domain/glossary'
  import type { Leg } from '../domain/logbook'
  import type { Weather } from '../domain/weather'
  import { glossary } from '../infrastructure/glossary'
  import { officialDocumentFor } from '../infrastructure/officialDocuments'
  import { LEVEL_LABELS, THEME_LABELS } from './labels'
  import Scene from './Scene.svelte'
  import Vocabulary from './Vocabulary.svelte'

  interface Props {
    flight: Flight
    leg: Leg
    weather: Weather
    onanswer: (choiceIndex: number) => void
    onfinish: () => void
    onleave: () => void
  }

  let { flight, leg, weather, onanswer, onfinish, onleave }: Props = $props()

  let correcting = $state(false)
  let questionHeading = $state<HTMLElement>()
  let correctionHeading = $state<HTMLElement>()

  const given = $derived(correcting ? flight.answers.at(-1) : undefined)
  const question = $derived(given?.question ?? currentQuestion(flight))
  const position = $derived(correcting ? flight.answers.length : flight.answers.length + 1)

  const statement = $derived(annotate(question?.statement ?? '', glossary))
  const choicesText = $derived(question?.choices.map((choice) => choice.text).join(' ; ') ?? '')
  const termsAsked = $derived(termsIn(`${question?.statement} ; ${choicesText}`))
  const termsExplained = $derived(termsIn(`${question?.statement} ; ${choicesText} ; ${question?.explanation}`))

  const sources = $derived(
    question?.references.map((reference) => ({ reference, document: officialDocumentFor(reference) })) ?? [],
  )

  $effect(() => {
    const heading = correcting ? correctionHeading : questionHeading
    heading?.focus({ preventScroll: !correcting })
  })

  function termsIn(text: string) {
    return annotate(text, glossary).filter((part) => part.meaning)
  }

  function choose(choiceIndex: number) {
    onanswer(choiceIndex)
    correcting = true
  }

  function carryOn() {
    if (flight.status !== 'en-route') return onfinish()

    correcting = false
    window.scrollTo({ top: 0 })
  }
</script>

<header>
  <Scene {weather} progress={flight.answers.length / QUESTIONS_PER_FLIGHT} diverted={flight.status === 'diverted'} compact />
</header>

{#if question}
  <main>
    <div class="instruments">
      <p><strong>{leg.from.code} → {leg.to.code}</strong> Question {position} sur {QUESTIONS_PER_FLIGHT}</p>
      <p class="fuel">
        Carburant {flight.fuel} sur {FULL_TANK}
        <span class="gauge" aria-hidden="true">
          {#each { length: FULL_TANK } as _, index}<i class={{ full: index < flight.fuel }}></i>{/each}
        </span>
      </p>
    </div>

    <p class="theme">{THEME_LABELS[question.theme]}. Niveau {question.level} : {LEVEL_LABELS[question.level].toLowerCase()}</p>
    <h2 bind:this={questionHeading} tabindex="-1">
      {#each statement as part}{part.text}{#if part.meaning && question.level === 1}<span class="meaning">{` (${part.meaning})`}</span>{/if}{/each}
    </h2>

    <ol>
      {#each question.choices as choice, index (choice.text)}
        <li>
          <button
            class={['choice', { right: given && choice.correct, wrong: given && !choice.correct && given.choiceIndex === index }]}
            disabled={correcting}
            onclick={() => choose(index)}
          >
            <span>{choice.text}</span>
            {#if given && choice.correct}<strong>Bonne réponse</strong>
            {:else if given?.choiceIndex === index}<strong>Votre réponse</strong>{/if}
          </button>
        </li>
      {/each}
    </ol>

    {#if given}
      <section>
        <h3 bind:this={correctionHeading} tabindex="-1">
          {given.correct ? 'Exact, vous avancez.' : 'Erreur, vous perdez du carburant.'}
        </h3>
        <p>{question.explanation}</p>
        <p class="references">
          Source :
          {#each sources as { reference, document }, index}
            {index > 0 ? ' ; ' : ''}{#if document}<a href={document} target="_blank" rel="noreferrer">{reference}</a>{:else}{reference}{/if}
          {/each}
        </p>
        <Vocabulary terms={termsExplained} open={question.level === 3} />
        <button class="primary" onclick={carryOn}>
          {flight.status === 'en-route' ? 'Question suivante' : 'Voir le bilan du vol'}
        </button>
      </section>
    {:else if question.level < 3}
      {#key question.id}<Vocabulary terms={termsAsked} />{/key}
    {/if}

    {#if flight.status === 'en-route'}
      <button class="quiet leave" onclick={onleave}>Interrompre le vol</button>
    {/if}
  </main>
{/if}

<style>
  header { position: relative; height: clamp(120px, 22vh, 200px); }
  main { max-width: 46rem; margin: 0 auto; padding: var(--space-3) var(--space-3) var(--space-5); }

  .instruments { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-2) var(--space-4); padding-bottom: var(--space-3); border-bottom: 1px solid var(--line); }
  .instruments strong { margin-right: var(--space-2); }
  .fuel { display: flex; align-items: center; gap: var(--space-2); }
  .gauge { display: flex; gap: 3px; }
  .gauge i { width: 14px; height: 18px; border: 2px solid var(--ink); border-radius: 2px; }
  .gauge i.full { background: var(--emphasis); }

  .theme { margin-top: var(--space-4); color: var(--ink-soft); font-size: var(--text-small); }
  h2 { margin: var(--space-2) 0 var(--space-4); font: 600 var(--text-lead) / 1.4 var(--font-body); text-wrap: pretty; }
  h2:focus, h3:focus { outline: none; box-shadow: none; }
  .meaning { font-weight: 400; color: var(--ink-soft); }

  ol { display: grid; gap: var(--space-2); margin-bottom: var(--space-3); }
  .choice { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: var(--space-1) var(--space-3); width: 100%; padding: var(--space-3); border: 2px solid var(--line); border-radius: var(--radius); background: var(--surface); text-align: left; }
  .choice:hover:enabled { border-color: var(--ink); }
  .choice:disabled { cursor: default; color: var(--ink); }
  .choice strong { font-size: var(--text-small); }
  .right { border-color: var(--right); background: var(--right-ground); }
  .right strong { color: var(--right); }
  .wrong { border-color: var(--wrong); background: var(--wrong-ground); }
  .wrong strong { color: var(--wrong); }

  section { display: grid; gap: var(--space-3); justify-items: start; margin-top: var(--space-4); }
  h3 { font-size: var(--text-lead); line-height: 1.3; }
  .references { font-size: var(--text-small); color: var(--ink-soft); }
  a { color: inherit; }
  .leave { margin: var(--space-3) 0 0 calc(-1 * var(--space-3)); }
</style>
