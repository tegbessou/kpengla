<script lang="ts">
  import {
    countRightLines,
    isRightDecision,
    isRightLine,
    type DepartureDecision,
    type FilledLines,
    type FuelExercise,
  } from '../domain/fuelExercise'
  import type { AircraftRates } from '../domain/fuelPlan'

  interface Props {
    models: readonly AircraftRates[]
    draw: (rates: AircraftRates) => FuelExercise
    onleave: () => void
  }

  let { models, draw, onleave }: Props = $props()

  // svelte-ignore state_referenced_locally
  let rates = $state.raw(models[0]!)
  let exercise = $state.raw<FuelExercise>()
  let typed = $state<{ -readonly [Line in keyof FilledLines]: FilledLines[Line] }>({})
  let decision = $state<DepartureDecision>()
  let corrected = $state(false)
  let heading = $state<HTMLElement>()
  let correctionHeading = $state<HTMLElement>()

  const lineCount = $derived(exercise?.sections.flatMap((section) => section.lines).length ?? 0)
  const rightLines = $derived(exercise ? countRightLines(exercise, typed) : 0)
  const rightDecision = $derived(exercise ? isRightDecision(exercise, decision) : false)

  $effect(() => {
    if (corrected) correctionHeading?.focus()
    else if (exercise || heading) heading?.focus()
  })

  function takeAFlight() {
    exercise = draw(rates)
    typed = {}
    decision = undefined
    corrected = false
    window.scrollTo({ top: 0 })
  }

  function check(event: SubmitEvent) {
    event.preventDefault()
    correct()
  }

  function correct() {
    corrected = true
  }

  function perMinute(rate: number): string {
    return `${rate.toLocaleString('fr-FR')} L/min`
  }

  function wordingOf(given: number | null | undefined): string {
    return given === null || given === undefined ? 'Pas de réponse' : `Votre réponse : ${given.toLocaleString('fr-FR')} L`
  }
</script>

<main>
  {#if !exercise}
    <h1 bind:this={heading} tabindex="-1">Devis carburant</h1>
    <p>Recevez un vol, remplissez la fiche en litres, puis décidez si vous partez. Une fiche vaut pour une seule branche.</p>
    <fieldset>
      <legend>Avion</legend>
      {#each models as model (model.name)}
        <label class={['model', { chosen: model === rates }]}>
          <input type="radio" name="aircraft" checked={model === rates} onchange={() => (rates = model)} />
          <span><strong>{model.name}</strong><small>Croisière {perMinute(model.cruise)}, attente {perMinute(model.holding)}</small></span>
        </label>
      {/each}
    </fieldset>
    <p class="note">
      Consommations indicatives, en croisière à 75 % de puissance. Pour un vrai vol, prenez celles de votre avion et faites
      relire votre devis à votre instructeur. La fiche n’a pas de ligne pour le roulage : demandez-lui comment le compter.
    </p>
    <div class="actions">
      <button class="primary" onclick={takeAFlight}>Recevoir un vol</button>
      <button class="quiet" onclick={onleave}>Retour au terrain</button>
    </div>
  {:else}
    <h1 bind:this={heading} tabindex="-1">Votre vol</h1>
    <ul class="facts">
      {#each exercise.facts as fact (fact)}<li>{fact}</li>{/each}
      <li>{rates.name} : croisière {perMinute(rates.cruise)}, attente {perMinute(rates.holding)}</li>
      <li>Carburant utilisable à bord : {exercise.usable} L</li>
    </ul>

    {#if corrected}
      <h2 bind:this={correctionHeading} tabindex="-1">
        {rightLines} {rightLines > 1 ? 'lignes justes' : 'ligne juste'} sur {lineCount}, {rightDecision
          ? 'bonne décision'
          : 'décision à revoir'}
      </h2>
      {#each exercise.sections as section (section.title)}
        <section>
          <h3>{section.title}</h3>
          {#each section.lines as line (line.id)}
            {@render verdict(isRightLine(line, typed), line.asked.label, [
              `${line.asked.expected} L`,
              wordingOf(typed[line.id]),
              line.method,
              `Règle : ${line.rule}. ${line.accepted}`,
            ])}
          {/each}
        </section>
      {/each}
      <section>
        <h3>Décision</h3>
        {@render verdict(rightDecision, 'Partir', [
          exercise.decision.mayDepart ? 'Côté carburant, oui' : 'Non, vous ne partez pas',
          decision === undefined ? 'Pas de réponse' : `Votre réponse : ${decision === 'go' ? 'oui' : 'non'}`,
          exercise.decision.why,
        ])}
      </section>
      <div class="actions">
        <button class="primary" onclick={takeAFlight}>Un autre vol</button>
        <button class="quiet" onclick={onleave}>Retour au terrain</button>
      </div>
    {:else}
      <p class="note">Litres = minutes × consommation. Arrondissez chaque ligne au litre supérieur, ou seulement le total. N’arrondissez jamais vers le bas.</p>
      <form onsubmit={check}>
        {#each exercise.sections as section (section.title)}
          <fieldset>
            <legend>{section.title}</legend>
            {#each section.lines as { id, asked, rule } (id)}
              <label class="line">
                <span><strong>{asked.label}</strong><small>{rule}</small></span>
                <span class="amount">
                  <input type="number" inputmode="decimal" step="any" min="0" autocomplete="off" required bind:value={typed[id]} />
                  L
                </span>
              </label>
            {/each}
          </fieldset>
        {/each}
        <fieldset>
          <legend>Avec {exercise.usable} L utilisables à bord, partez-vous ?</legend>
          <div class="actions">
            <label class={['model', { chosen: decision === 'go' }]}>
              <input type="radio" name="decision" value="go" required bind:group={decision} /><span>Oui</span>
            </label>
            <label class={['model', { chosen: decision === 'stay' }]}>
              <input type="radio" name="decision" value="stay" required bind:group={decision} /><span>Non</span>
            </label>
          </div>
        </fieldset>
        <div class="actions">
          <button class="primary">Vérifier mon devis</button>
          <button type="button" class="quiet" onclick={correct}>Voir la correction</button>
        </div>
      </form>
      <button class="quiet leave" onclick={onleave}>Quitter l’entraînement</button>
    {/if}
  {/if}
</main>

{#snippet verdict(right: boolean, label: string, [answer, ...details]: string[])}
  <div class={['verdict', right ? 'right' : 'wrong']}>
    <p>{label} : {right ? 'juste' : 'à corriger'}</p>
    <p><strong>{answer}</strong></p>
    {#each details as detail (detail)}<p class="detail">{detail}</p>{/each}
  </div>
{/snippet}

<style>
  main { display: grid; gap: var(--space-3); max-width: 46rem; margin: 0 auto; padding: var(--space-4) var(--space-3) var(--space-5); }
  h1 { font: 600 clamp(2rem, 6vw, 3rem) / 1.1 var(--font-title); }
  h1:focus, h2:focus { outline: none; box-shadow: none; }
  h3 { font-size: var(--text-lead); }
  form, section { display: grid; gap: var(--space-3); }

  .facts { padding: var(--space-2) var(--space-3); border-left: 4px solid var(--emphasis); background: var(--surface); }
  .facts li { padding: var(--space-1) 0; }
  .note, small, .detail { color: var(--ink-soft); font-size: var(--text-small); }
  small { display: block; line-height: 1.3; }

  fieldset { display: grid; gap: var(--space-2); min-width: 0; margin: 0; padding: 0; border: 0; }
  legend { margin-bottom: var(--space-2); padding: 0; font: 600 var(--text-lead) / 1.2 var(--font-body); }

  .model { position: relative; display: flex; align-items: center; min-height: var(--touch); padding: var(--space-2) var(--space-3); border: 2px solid var(--line); border-radius: var(--radius); background: var(--surface); cursor: pointer; }
  .model.chosen { border-color: var(--ink); box-shadow: inset 0 0 0 1px var(--ink); }
  .model:has(:focus-visible) { outline: 3px solid var(--emphasis); outline-offset: 2px; }
  .model input { position: absolute; opacity: 0; }

  .line { display: flex; justify-content: space-between; align-items: center; gap: var(--space-3); padding-bottom: var(--space-2); border-bottom: 1px solid var(--line); }
  .amount { display: flex; flex: none; align-items: center; gap: var(--space-2); }
  .amount input { width: 5.5rem; min-height: var(--touch); padding: var(--space-2); border: 2px solid var(--line); border-radius: var(--radius); background: var(--surface); color: inherit; font: 600 var(--text-lead) / 1 var(--font-body); }

  .verdict { padding: var(--space-2) var(--space-3); border: 2px solid; border-radius: var(--radius); }
  .right { border-color: var(--right); background: var(--right-ground); }
  .wrong { border-color: var(--wrong); background: var(--wrong-ground); }
  .actions { display: flex; flex-wrap: wrap; gap: var(--space-2); }
  .leave { justify-self: start; margin-left: calc(-1 * var(--space-3)); }
</style>
