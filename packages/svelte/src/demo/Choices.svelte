<script lang="ts">
  import { Selector } from '@totemui/svelte'

  let { axis, values, value = $bindable(), disabled = false, columns }: {
    axis: string
    values: readonly string[]
    value: string
    disabled?: boolean
    columns?: number
  } = $props()

  const options = $derived(values.map(id => ({ id, label: id })))
  const cols = $derived(columns ?? (values.length > 4 ? 4 : values.length))
</script>

<div class="choices" data-catalog-axis={axis}>
  <Selector label={axis} {options} {disabled} columns={cols} bind:value />
</div>

<style>
  .choices { min-width: 0; width: 100%; max-width: 100%; }
  .choices :global([data-totem="Selector"]) {
    display: grid !important;
    grid-template-areas: "core" !important;
    grid-template-columns: minmax(0, 1fr) !important;
    grid-template-rows: auto !important;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    justify-items: start;
  }
  .choices :global([data-part="core"]),
  .choices :global(.selector),
  .choices :global([role="radiogroup"]) {
    width: 100%;
    max-width: 100%;
    min-width: 0;
  }
  .choices :global([data-part="core"]) { grid-area: core; }
  .choices :global(.selector) { align-items: start; }
  .choices :global([role="radiogroup"]) {
    display: flex !important;
    flex-wrap: wrap;
    justify-content: flex-start;
  }
</style>
