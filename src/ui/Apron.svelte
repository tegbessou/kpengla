<script lang="ts">
  import type { Progress } from '../application/revision'
  import { EXAM_FORMATS, rightAnswersToPass } from '../domain/exam'
  import { isExamOpen, isReady, type ThemeReadiness } from '../domain/examBriefing'
  import type { Leg } from '../domain/logbook'
  import { levelOf } from '../domain/mastery'
  import { THEMES_OF, type Subject, type Theme } from '../domain/question'
  import type { Weather } from '../domain/weather'
  import { LEVEL_LABELS, SUBJECT_LABELS, THEME_LABELS, WEATHER_LABELS } from './labels'
  import Scene from './Scene.svelte'

  interface SubjectBriefing {
    subject: Subject
    open: boolean
    weather: Weather
  }

  interface Props {
    progress: Progress
    leg: Leg
    subjects: readonly SubjectBriefing[]
    subjectWeather: Weather
    weatherOf: (theme: Theme) => Weather
    readiness: readonly ThemeReadiness[]
    onsubject: (subject: Subject) => void
    ontakeoff: () => void
    onexam: () => void
    onradio: () => void
    oncalculate: () => void
    onfuelplan: () => void
    onnavigate: () => void
  }

  let { progress, leg, subjects, subjectWeather, weatherOf, readiness, onsubject, ontakeoff, onexam, onradio, oncalculate, onfuelplan, onnavigate }: Props =
    $props()

  const subject = $derived(progress.subject)
  const examFormat = $derived(EXAM_FORMATS[subject])

  const briefings = $derived(
    THEMES_OF[subject].map((theme) => ({ theme, weather: weatherOf(theme), level: levelOf(progress.mastery, theme) })),
  )
  const examOpen = $derived(isExamOpen(readiness))
  const latestExamsFirst = $derived(progress.exams.filter((exam) => exam.subject === subject).reverse())
  const latestFirst = $derived([...progress.logbook].reverse())
  const flownOn = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' })
</script>

<header>
  <Scene weather={subjectWeather} />
  <div class="briefing">
    <p class="brand">Kpengla</p>
    <h1>{leg.from.code} → {leg.to.code}</h1>
    <p class="names">{leg.from.name} vers {leg.to.name}</p>
    {#if progress.ongoingExam}
      <button class="primary" onclick={onexam}>Reprendre l’examen</button>
      <p class="rules">Le chronomètre tourne. Vous redécollerez après l’examen.</p>
    {:else}
      <button class="primary" onclick={ontakeoff}>Décoller</button>
      <p class="rules">{SUBJECT_LABELS[subject]} : dix questions, trois erreurs permises.</p>
    {/if}
  </div>
</header>

<main>
  <section>
    <h2>Entraînement radio</h2>
    <p class="detail rule-text">
      Un vol local au départ du Versoud, du parking au parking. Vous écoutez, vous répondez à voix haute, puis vous vérifiez.
      Sans effet sur la météo ni sur le test en vol.
    </p>
    {#if progress.ongoingExam}
      <p>L’entraînement reprendra après l’examen.</p>
    {:else}
      <button class="primary" onclick={onradio}>Prendre le micro</button>
    {/if}
  </section>

  <section>
    <h2>Calculs en vol</h2>
    <p class="detail rule-text">
      Dix calculs à faire de tête pour votre avion : temps, dérive, estimée, essence et déroutement. Les formules restent sous
      les yeux. Sans effet sur la météo ni sur le test en vol.
    </p>
    {#if progress.ongoingExam}
      <p>L’entraînement reprendra après l’examen.</p>
    {:else}
      <button class="primary" onclick={oncalculate}>Sortir le chronomètre</button>
    {/if}
  </section>

  <section>
    <h2>Devis carburant</h2>
    <p class="detail rule-text">
      Un vol, une fiche à remplir ligne par ligne, et une décision : partir ou non. Sans effet sur la météo ni sur le test en vol.
    </p>
    {#if progress.ongoingExam}
      <p>L’entraînement reprendra après l’examen.</p>
    {:else}
      <button class="primary" onclick={onfuelplan}>Remplir un devis</button>
    {/if}
  </section>

  <section>
    <h2>Navigation</h2>
    <p class="detail rule-text">
      Du Versoud à Valence : préparation, radio, calculs et imprévus dans un même vol. Sans effet sur la météo ni sur le test en
      vol.
    </p>
    {#if progress.ongoingExam}
      <p>L’entraînement reprendra après l’examen.</p>
    {:else}
      <button class="primary" onclick={onnavigate}>Partir pour Valence</button>
    {/if}
  </section>

  <fieldset class="subjects" disabled={progress.ongoingExam !== undefined}>
    <legend>Choisissez une matière</legend>
    {#if progress.ongoingExam}<p class="detail blocked">La matière est bloquée pendant l’examen.</p>{/if}
    {#each subjects as { subject: name, open, weather } (name)}
      <label class={{ chosen: name === subject, closed: !open }}>
        <input type="radio" name="subject" checked={name === subject} disabled={!open} onchange={() => onsubject(name)} />
        <span class="sky {weather}" aria-hidden="true"></span>
        <span>
          <strong>{SUBJECT_LABELS[name]}</strong>
          <small>{open ? WEATHER_LABELS[weather] : 'En préparation'}</small>
        </span>
      </label>
    {/each}
  </fieldset>

  <section>
    <h2>Météo par thème : {SUBJECT_LABELS[subject].toLowerCase()}</h2>
    <ul class="themes">
      {#each briefings as { theme, weather, level } (theme)}
        <li>
          <span class="sky {weather}" aria-hidden="true"></span>
          <div>
            <p><strong>{THEME_LABELS[theme]}</strong></p>
            <p class="detail">{WEATHER_LABELS[weather]}</p>
            <p class="detail">Niveau {level} sur 3 : {LEVEL_LABELS[level].toLowerCase()}</p>
          </div>
        </li>
      {/each}
    </ul>
  </section>

  <div class="records">
    <section>
      <h2>Test en vol</h2>
      <p class="detail rule-text">
        {SUBJECT_LABELS[subject]} : {examFormat.questions} questions, {examFormat.minutes} minutes, {rightAnswersToPass(subject)}
        bonnes réponses pour réussir. Aucune aide.
      </p>
      {#if progress.ongoingExam}
        <p>Un examen est en cours.</p>
      {:else if examOpen}
        <button class="primary" onclick={onexam}>Commencer l’examen</button>
      {:else}
        <p><strong>Verrouillé.</strong> Il s’ouvre par beau temps dans chaque thème. Il reste :</p>
        <ul class="missing">
          {#each readiness.filter((theme) => !isReady(theme)) as { theme, weather, stillToSee } (theme)}
            <li>
              {THEME_LABELS[theme]} :
              {stillToSee > 0 ? `encore ${stillToSee} ${stillToSee > 1 ? 'questions' : 'question'} à voir` : ''}{stillToSee > 0 && weather !== 'clear' && weather !== 'unknown' ? ', et ' : ''}{weather !== 'clear' && weather !== 'unknown' ? 'des révisions à faire' : ''}
            </li>
          {/each}
        </ul>
      {/if}
      {#if latestExamsFirst.length > 0}
        <table>
          <thead><tr><th>Date</th><th>Score</th><th>Résultat</th></tr></thead>
          <tbody>
            {#each latestExamsFirst as exam (exam.takenAt)}
              <tr>
                <td>{flownOn.format(new Date(exam.takenAt))}</td>
                <td>{exam.score}/{exam.asked}</td>
                <td>{exam.passed ? 'Réussi' : 'À repasser'}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      {/if}
    </section>

    <section>
      <h2>Carnet de vol</h2>
      {#if latestFirst.length === 0}
        <p class="empty">Aucun vol pour l’instant. Le premier vous mène à {leg.to.name}.</p>
      {:else}
        <table>
          <thead><tr><th>Date</th><th>Trajet</th><th>Matière</th><th>Score</th><th>Issue</th></tr></thead>
          <tbody>
            {#each latestFirst as entry (entry.flownAt)}
              <tr>
                <td>{flownOn.format(new Date(entry.flownAt))}</td>
                <td>{entry.from} → {entry.to}</td>
                <td>{SUBJECT_LABELS[entry.subject]}</td>
                <td>{entry.score}/{entry.answered}</td>
                <td>{entry.status === 'landed' ? 'Arrivé' : 'Dérouté'}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      {/if}
    </section>
  </div>
</main>

<style>
  header { position: relative; min-height: min(72vh, 600px); }
  .briefing { position: relative; max-width: 68rem; margin: 0 auto; padding: var(--space-4) var(--space-3); }
  .brand { font: 600 var(--text-lead) / 1 var(--font-title); }
  h1 { margin-top: var(--space-4); font: 600 var(--text-display) / 1 var(--font-title); }
  .names { margin: var(--space-2) 0 var(--space-3); font-size: var(--text-lead); }
  .rules { margin-top: var(--space-2); font-size: var(--text-small); }

  main { display: grid; gap: var(--space-5) var(--space-6); max-width: 68rem; margin: 0 auto; padding: var(--space-5) var(--space-3) var(--space-6); }
  @media (min-width: 56rem) { main { grid-template-columns: 1fr 1fr; } }

  .subjects { grid-column: 1 / -1; display: grid; grid-template-columns: repeat(auto-fill, minmax(17rem, 1fr)); gap: var(--space-2); min-width: 0; margin: 0; padding: 0; border: 0; }
  legend { margin-bottom: var(--space-3); padding: 0; font: 600 var(--text-title) / 1.15 var(--font-title); }
  label { position: relative; display: flex; align-items: center; gap: var(--space-3); min-height: 64px; padding: var(--space-2) var(--space-3); border: 2px solid var(--line); border-radius: var(--radius); background: var(--surface); cursor: pointer; }
  label:hover, label.chosen { border-color: var(--ink); }
  label.chosen { box-shadow: inset 0 0 0 1px var(--ink); }
  label.closed { border-style: dashed; border-color: var(--line); background: none; cursor: default; }
  .subjects:disabled label { border-color: var(--line); cursor: default; }
  .blocked { grid-column: 1 / -1; }
  label:has(:focus-visible) { outline: 3px solid var(--emphasis); outline-offset: 2px; }
  label input { position: absolute; opacity: 0; }
  label strong, label small { display: block; line-height: 1.3; }
  label small { color: var(--ink-soft); font-size: var(--text-small); }
  .records { display: grid; align-content: start; gap: var(--space-5); }
  .themes li { display: grid; grid-template-columns: 40px 1fr; gap: var(--space-3); padding: var(--space-3) 0; border-bottom: 1px solid var(--line); }
  .sky { flex: none; width: 40px; height: 40px; border-radius: 50%; border: 2px solid var(--ink); }
  .sky.clear { background: var(--emphasis); }
  .sky.cloudy { background: linear-gradient(to top, #9fb0bc 50%, var(--emphasis) 50%); }
  .sky.overcast { background: #71808d; }
  .sky.unknown { border-style: dashed; }
  .detail, .empty { color: var(--ink-soft); font-size: var(--text-small); }
  .empty { margin-top: var(--space-3); }
  .rule-text { margin: var(--space-2) 0 var(--space-3); }
  .missing { margin: var(--space-2) 0 var(--space-3); padding-left: var(--space-3); list-style: disc; }

  table { width: 100%; margin-top: var(--space-2); border-collapse: collapse; font-variant-numeric: tabular-nums; }
  th, td { padding: var(--space-2) var(--space-2) var(--space-2) 0; border-bottom: 1px solid var(--line); text-align: left; }
  th { font-size: var(--text-small); color: var(--ink-soft); }
</style>
