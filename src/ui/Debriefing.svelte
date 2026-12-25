<script lang="ts">
  import { mistakes, score, type Flight } from '../domain/flight'
  import type { Leg } from '../domain/logbook'
  import { levelOf, type Mastery } from '../domain/mastery'
  import { subjectOf, THEMES_OF } from '../domain/question'
  import type { Weather } from '../domain/weather'
  import ChartSymbol from './ChartSymbol.svelte'
  import FullMessage from './FullMessage.svelte'
  import { LEVEL_LABELS, THEME_LABELS } from './labels'
  import Scene from './Scene.svelte'

  interface Props {
    flight: Flight
    leg: Leg
    weather: Weather
    masteryAtTakeOff: Mastery
    mastery: Mastery
    onclose: () => void
  }

  let { flight, leg, weather, masteryAtTakeOff, mastery, onclose }: Props = $props()

  const landed = $derived(flight.status === 'landed')
  const missed = $derived(mistakes(flight))
  const levelChanges = $derived(
    THEMES_OF[subjectOf(flight.questions[0]!.theme)]
      .map((theme) => ({ theme, before: levelOf(masteryAtTakeOff, theme), after: levelOf(mastery, theme) }))
      .filter((change) => change.before !== change.after),
  )
</script>

<header>
  <Scene {weather} progress={landed ? 1 : flight.answers.length / 10} diverted={!landed} compact />
</header>

<main>
  <h1>{landed ? `Arrivée à ${leg.to.name}` : 'Déroutement, réservoir vide'}</h1>
  <p class="score">{score(flight)} bonnes réponses sur {flight.answers.length}.
    {landed ? '' : `Vous repartirez de ${leg.from.name}.`}</p>

  {#each levelChanges as { theme, before, after } (theme)}
    <p class="change">
      <strong>{THEME_LABELS[theme]}</strong> :
      {after > before ? 'vous montez' : 'vous revenez'} au niveau {after}, {LEVEL_LABELS[after].toLowerCase()}.
    </p>
  {/each}

  {#if missed.length > 0}
    <h2>À revoir</h2>
    <ul>
      {#each missed as question (question.id)}
        <li>
          <p>{question.statement}</p>
          {#if question.symbol}<ChartSymbol symbol={question.symbol} />{/if}
          {#if question.message}<FullMessage message={question.message} />{/if}
          <p><strong>{question.choices.find((choice) => choice.correct)?.text}</strong></p>
          <p class="why">{question.explanation}</p>
        </li>
      {/each}
    </ul>
  {/if}

  <button class="primary" onclick={onclose}>Retour au terrain</button>
</main>

<style>
  header { position: relative; height: clamp(140px, 28vh, 260px); }
  main { max-width: 46rem; margin: 0 auto; padding: var(--space-4) var(--space-3) var(--space-5); }
  h1 { font: 600 clamp(2rem, 6vw, 3rem) / 1.1 var(--font-title); }
  .score { margin: var(--space-2) 0 var(--space-4); font-size: var(--text-lead); }
  .change { margin-bottom: var(--space-3); padding: var(--space-3); background: var(--emphasis); border-radius: var(--radius); }
  h2 { margin-top: var(--space-4); }
  ul { margin: var(--space-2) 0 var(--space-4); }
  li { display: grid; gap: var(--space-2); padding: var(--space-3) 0; border-bottom: 1px solid var(--line); }
  .why { color: var(--ink-soft); }
</style>
