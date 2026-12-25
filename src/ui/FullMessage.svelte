<script lang="ts">
  let { message }: { message: string } = $props()
</script>

<code>{message}</code>

<style>
  code { display: block; margin-bottom: var(--space-3); padding: var(--space-3); border: 1px solid var(--line); border-radius: var(--radius); background: var(--surface); font: 400 var(--text-small) / 1.6 var(--font-message); white-space: pre-wrap; overflow-wrap: anywhere; }
</style>
