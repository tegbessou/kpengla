<script lang="ts">
  import type { Progress } from '../application/revision'
  import type { Leg } from '../domain/logbook'
  import { levelOf } from '../domain/mastery'
  import { THEMES, type Theme } from '../domain/question'
  import type { Weather } from '../domain/weather'
  import { LEVEL_LABELS, THEME_LABELS, WEATHER_LABELS } from './labels'
  import Scene from './Scene.svelte'

  interface Props {
    progress: Progress
    leg: Leg
    overallWeather: Weather
    weatherByTheme: Record<Theme, Weather>
    ontakeoff: () => void
  }

  let { progress, leg, overallWeather, weatherByTheme, ontakeoff }: Props = $props()

  const levels = $derived({
    traffic: levelOf(progress.mastery, 'traffic'),
    airspace: levelOf(progress.mastery, 'airspace'),
    procedures: levelOf(progress.mastery, 'procedures'),
  })
  const latestFirst = $derived([...progress.logbook].reverse())
  const flownOn = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' })
</script>

<header>
  <Scene weather={overallWeather} />
  <div class="briefing">
    <p class="brand">Kpengla</p>
    <h1>{leg.from.code} → {leg.to.code}</h1>
    <p class="names">{leg.from.name} vers {leg.to.name}</p>
    <button class="primary" onclick={ontakeoff}>Décoller</button>
    <p class="rules">Dix questions, trois erreurs permises.</p>
  </div>
</header>

<main>
  <section>
    <h2>Météo du droit aérien</h2>
    <ul>
      {#each THEMES as theme (theme)}
        <li>
          <span class="sky {weatherByTheme[theme]}" aria-hidden="true"></span>
          <div>
            <p><strong>{THEME_LABELS[theme]}</strong></p>
            <p class="detail">{WEATHER_LABELS[weatherByTheme[theme]]}</p>
            <p class="detail">Niveau {levels[theme]} sur 3 : {LEVEL_LABELS[levels[theme]].toLowerCase()}</p>
          </div>
        </li>
      {/each}
    </ul>
  </section>

  <section>
    <h2>Carnet de vol</h2>
    {#if latestFirst.length === 0}
      <p class="empty">Aucun vol pour l’instant. Le premier vous mène à {leg.to.name}.</p>
    {:else}
      <table>
        <thead><tr><th>Date</th><th>Trajet</th><th>Score</th><th>Issue</th></tr></thead>
        <tbody>
          {#each latestFirst as entry (entry.flownAt)}
            <tr>
              <td>{flownOn.format(new Date(entry.flownAt))}</td>
              <td>{entry.from} → {entry.to}</td>
              <td>{entry.score}/{entry.answered}</td>
              <td>{entry.status === 'landed' ? 'Arrivé' : 'Dérouté'}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}
  </section>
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

  li { display: grid; grid-template-columns: 40px 1fr; gap: var(--space-3); padding: var(--space-3) 0; border-bottom: 1px solid var(--line); }
  .sky { width: 40px; height: 40px; border-radius: 50%; border: 2px solid var(--ink); }
  .sky.clear { background: var(--emphasis); }
  .sky.cloudy { background: linear-gradient(to top, #9fb0bc 50%, var(--emphasis) 50%); }
  .sky.overcast { background: #71808d; }
  .sky.unknown { border-style: dashed; }
  .detail, .empty { color: var(--ink-soft); font-size: var(--text-small); }
  .empty { margin-top: var(--space-3); }

  table { width: 100%; margin-top: var(--space-2); border-collapse: collapse; font-variant-numeric: tabular-nums; }
  th, td { padding: var(--space-2) var(--space-2) var(--space-2) 0; border-bottom: 1px solid var(--line); text-align: left; }
  th { font-size: var(--text-small); color: var(--ink-soft); }
</style>
