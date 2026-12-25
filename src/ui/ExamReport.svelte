<script lang="ts">
  import { isRight, resultOf, rightAnswersToPass, type Exam } from '../domain/exam'
  import { annotate } from '../domain/glossary'
  import { glossary } from '../infrastructure/glossary'
  import ChartSymbol from './ChartSymbol.svelte'
  import FullMessage from './FullMessage.svelte'
  import { SUBJECT_LABELS, THEME_LABELS } from './labels'
  import References from './References.svelte'
  import Vocabulary from './Vocabulary.svelte'

  let { exam, onclose }: { exam: Exam; onclose: () => void } = $props()

  let heading = $state<HTMLElement>()
  $effect(() => heading?.focus({ preventScroll: true }))

  const result = $derived(resultOf(exam))
  const corrections = $derived(
    exam.questions.map((question, index) => ({
      question,
      number: index + 1,
      right: isRight(exam, index),
      given: question.choices[exam.answers[index] ?? -1]?.text,
      expected: question.choices.find((choice) => choice.correct)?.text,
      terms: annotate([question.statement, ...question.choices.map((c) => c.text), question.explanation].join(' ; '), glossary)
        .filter((part) => part.meaning),
    })),
  )
  const missed = $derived(corrections.filter((correction) => !correction.right))
  const succeeded = $derived(corrections.filter((correction) => correction.right))
</script>

<main>
  <h1 bind:this={heading} tabindex="-1">{result.passed ? 'Test en vol réussi' : 'Test en vol à repasser'}</h1>
  <p class="score">
    {SUBJECT_LABELS[exam.subject]} : {result.score} sur {exam.questions.length}. Il en faut {rightAnswersToPass(exam.subject)}.
  </p>

  <h2>Par thème</h2>
  <table>
    <tbody>
      {#each result.byTheme as { theme, right, asked } (theme)}
        <tr><th scope="row">{THEME_LABELS[theme]}</th><td>{right}/{asked}</td></tr>
      {/each}
    </tbody>
  </table>

  {#if missed.length > 0}
    <h2>À revoir</h2>
    <p class="hint">Ces questions reviendront dans vos prochains vols.</p>
    {@render list(missed)}
  {/if}

  {#if succeeded.length > 0}
    <details>
      <summary>Voir les bonnes réponses ({succeeded.length})</summary>
      {@render list(succeeded)}
    </details>
  {/if}

  <button class="primary" onclick={onclose}>Retour au terrain</button>
</main>

{#snippet list(items: typeof corrections)}
  <ul>
    {#each items as { question, number, right, given, expected, terms } (question.id)}
      <li>
        <p>{number}. {question.statement}</p>
        {#if question.symbol}<ChartSymbol symbol={question.symbol} />{/if}
        {#if question.message}<FullMessage message={question.message} />{/if}
        {#if !right}<p class="given">Votre réponse : {given ?? 'aucune'}</p>{/if}
        <p class="expected">Bonne réponse : {expected}</p>
        <p>{question.explanation}</p>
        <References references={question.references} />
        <Vocabulary {terms} />
      </li>
    {/each}
  </ul>
{/snippet}

<style>
  main { max-width: 46rem; margin: 0 auto; padding: var(--space-5) var(--space-3); }
  h1 { font: 600 clamp(2rem, 6vw, 3rem) / 1.1 var(--font-title); }
  h1:focus { outline: none; box-shadow: none; }
  .score { margin-top: var(--space-2); font-size: var(--text-lead); }
  h2 { margin-top: var(--space-5); }
  .hint { color: var(--ink-soft); font-size: var(--text-small); }

  table { width: 100%; margin-top: var(--space-2); border-collapse: collapse; font-variant-numeric: tabular-nums; }
  th, td { padding: var(--space-2) 0; border-bottom: 1px solid var(--line); text-align: left; font-weight: 400; }
  td { text-align: right; font-weight: 600; }

  li { display: grid; gap: var(--space-2); padding: var(--space-3) 0; border-bottom: 1px solid var(--line); }
  li > p:first-child { font-weight: 600; }
  .given { color: var(--wrong); }
  .expected { color: var(--right); font-weight: 600; }
  summary { min-height: var(--touch); margin-top: var(--space-4); align-content: center; cursor: pointer; font-weight: 600; }
  .primary { margin-top: var(--space-4); }
</style>
