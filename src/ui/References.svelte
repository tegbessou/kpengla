<script lang="ts">
  import { officialDocumentFor } from '../infrastructure/officialDocuments'

  let { references }: { references: readonly string[] } = $props()

  const sources = $derived(references.map((reference) => ({ reference, document: officialDocumentFor(reference) })))
</script>

<p>
  Source :
  {#each sources as { reference, document }, index}
    {index > 0 ? ' ; ' : ''}{#if document}<a href={document} target="_blank" rel="noreferrer">{reference}</a>{:else}{reference}{/if}
  {/each}
</p>

<style>
  p { font-size: var(--text-small); color: var(--ink-soft); }
  a { color: inherit; }
</style>
