<script lang="ts">
  import type { ChartSymbol } from '../domain/chartSymbol'
  import { CHART_SYMBOLS } from './chartSymbols'

  let { symbol }: { symbol: ChartSymbol } = $props()

  const drawing = $derived(CHART_SYMBOLS[symbol])
</script>

<svg viewBox="0 0 64 64" role="img" aria-label="Symbole. {drawing.description}.">{@html drawing.shapes}</svg>

<style>
  svg { display: block; width: 8rem; height: 8rem; margin-bottom: var(--space-3); padding: var(--space-2); border: 1px solid var(--line); border-radius: var(--radius); background: var(--surface); }
</style>
