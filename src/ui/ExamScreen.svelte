<script lang="ts">
  import { EXAM_FORMATS, remainingSeconds, type Exam } from '../domain/exam'
  import ChartSymbol from './ChartSymbol.svelte'
  import FullMessage from './FullMessage.svelte'
  import { SUBJECT_LABELS } from './labels'

  interface Props {
    exam: Exam
    now: Date
    onanswer: (questionIndex: number, choiceIndex: number) => void
    onhandin: () => void
    onleave: () => void
  }

  let { exam, now, onanswer, onhandin, onleave }: Props = $props()

  let position = $state(0)
  let confirming = $state(false)
  let heading = $state<HTMLElement>()

  const question = $derived(exam.questions[position]!)
  const chosen = $derived(exam.answers[position] ?? null)
  const unanswered = $derived(exam.answers.filter((answer) => answer === null).length)
  const isLast = $derived(position === exam.questions.length - 1)
  const secondsLeft = $derived(remainingSeconds(exam, now))
  const clock = $derived(`${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, '0')}`)

  $effect(() => {
    void position
    void confirming
    heading?.focus({ preventScroll: true })
  })

  function goTo(newPosition: number) {
    position = newPosition
    confirming = false
    window.scrollTo({ top: 0 })
  }

  function askConfirmation() {
    confirming = true
    window.scrollTo({ top: 0 })
  }
</script>

<header>
  <p><strong>Test en vol</strong> {SUBJECT_LABELS[exam.subject]}</p>
  <p class={['clock', { short: secondsLeft < 300 }]} role="timer" aria-label="Temps restant sur {EXAM_FORMATS[exam.subject].minutes} minutes">
    {clock}
  </p>
</header>

<main>
  {#if confirming}
    <h2 bind:this={heading} tabindex="-1">Rendre l’examen ?</h2>
    <p>
      {unanswered === 0
        ? 'Vous avez répondu à toutes les questions.'
        : `${unanswered} ${unanswered > 1 ? 'questions restent' : 'question reste'} sans réponse. Une question sans réponse compte comme fausse.`}
    </p>
    <div class="actions">
      <button class="secondary" onclick={() => goTo(position)}>Continuer l’examen</button>
      <button class="primary" onclick={onhandin}>Rendre</button>
    </div>
  {:else}
    <p class="position">Question {position + 1} sur {exam.questions.length}</p>
    <h2 bind:this={heading} tabindex="-1">
      {#if question.symbol}<ChartSymbol symbol={question.symbol} />{/if}
      {#if question.message}<FullMessage message={question.message} />{/if}
      {question.statement}
    </h2>

    {#key position}
      <fieldset>
        <legend>Votre réponse</legend>
        {#each question.choices as choice, index (choice.text)}
          <label class={{ chosen: chosen === index }}>
            <input
              type="radio"
              name="question-{position}"
              checked={chosen === index}
              onchange={() => onanswer(position, index)}
            />
            {choice.text}
          </label>
        {/each}
      </fieldset>
    {/key}

    <div class="actions">
      <button class="secondary" disabled={position === 0} onclick={() => goTo(position - 1)}>Précédente</button>
      {#if isLast}
        <button class="primary" onclick={askConfirmation}>Terminer</button>
      {:else}
        <button class="primary" onclick={() => goTo(position + 1)}>Suivante</button>
      {/if}
    </div>
  {/if}

  <nav aria-label="Questions de l’examen">
    <ol>
      {#each exam.answers as answer, index}
        <li>
          <button
            class={{ answered: answer !== null }}
            aria-current={!confirming && index === position ? 'step' : undefined}
            aria-label="Question {index + 1}, {answer === null ? 'sans réponse' : 'répondue'}"
            onclick={() => goTo(index)}>{index + 1}</button
          >
        </li>
      {/each}
    </ol>
  </nav>

  {#if !confirming}
    <div class="exits">
      {#if !isLast}<button class="quiet" onclick={askConfirmation}>Rendre l’examen</button>{/if}
      <button class="quiet" onclick={onleave}>Quitter l’écran, le chronomètre continue</button>
    </div>
  {/if}
</main>

<style>
  header { position: sticky; top: 0; z-index: 1; display: flex; justify-content: space-between; align-items: center; gap: var(--space-3); padding: var(--space-2) max(var(--space-3), calc((100% - 44rem) / 2)); background: var(--ink); color: #fff; }
  header strong { margin-right: var(--space-2); }
  .clock { font: 600 var(--text-title) / 1.2 var(--font-title); font-variant-numeric: tabular-nums; }
  .clock.short { padding: 0 var(--space-2); border-radius: var(--radius); background: var(--emphasis); color: var(--ink); }

  main { max-width: 46rem; margin: 0 auto; padding: var(--space-4) var(--space-3) var(--space-5); }
  .position { color: var(--ink-soft); font-size: var(--text-small); }
  h2 { margin: var(--space-2) 0 var(--space-4); font: 600 var(--text-lead) / 1.4 var(--font-body); text-wrap: pretty; }
  h2:focus { outline: none; box-shadow: none; }

  fieldset { display: grid; gap: var(--space-2); min-width: 0; margin: 0; padding: 0; border: 0; }
  legend { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  label { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: var(--space-3); min-height: var(--touch); padding: var(--space-3); border: 2px solid var(--line); border-radius: var(--radius); background: var(--surface); cursor: pointer; }
  label:hover, label.chosen { border-color: var(--ink); }
  input { width: 20px; height: 20px; margin: 0; accent-color: var(--ink); }

  .actions { display: flex; flex-wrap: wrap; justify-content: space-between; gap: var(--space-3); margin-top: var(--space-4); }
  .secondary { padding: var(--space-2) var(--space-4); border: 2px solid var(--ink); border-radius: var(--radius); background: none; font-weight: 600; }
  .secondary:disabled { border-color: var(--line); color: var(--ink-soft); cursor: default; }

  nav { margin-top: var(--space-5); }
  ol { display: grid; grid-template-columns: repeat(auto-fill, minmax(var(--touch), 1fr)); gap: var(--space-2); }
  ol button { width: 100%; border: 2px solid var(--line); border-radius: var(--radius); background: none; font-variant-numeric: tabular-nums; }
  ol button.answered { border-color: var(--ink); background: var(--ink); color: #fff; }
  ol button[aria-current] { box-shadow: 0 0 0 3px var(--emphasis); }
  .exits { display: flex; flex-wrap: wrap; gap: var(--space-2); margin: var(--space-4) 0 0 calc(-1 * var(--space-3)); }
</style>
