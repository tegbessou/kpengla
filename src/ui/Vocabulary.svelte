<script lang="ts">
  import type { TextPart } from '../domain/glossary'

  let { terms, open = false }: { terms: readonly TextPart[]; open?: boolean } = $props()
</script>

{#if terms.length > 0}
  <details {open}>
    <summary>Vocabulaire</summary>
    <dl>
      {#each terms as term (term.text)}
        <div><dt>{term.text}</dt><dd>{term.meaning}</dd></div>
      {/each}
    </dl>
  </details>
{/if}

<style>
  summary { min-height: var(--touch); display: list-item; align-content: center; cursor: pointer; font-weight: 600; color: var(--ink-soft); }
  dl { display: grid; gap: var(--space-2); }
  div { display: grid; grid-template-columns: 4.5rem 1fr; gap: var(--space-2); }
  dt { font-weight: 600; }
</style>
