<script lang="ts">
  import { Button, OptionRow } from '@totemui/svelte'
  import type { Snippet } from 'svelte'

  let {
    omKeys = [],
    om = $bindable<Record<string, boolean>>({}),
    children
  }: {
    omKeys?: readonly string[]
    om?: Record<string, boolean>
    children?: Snippet
  } = $props()

  let expanded = $state(false)

  function setOm(key: string, show: boolean) {
    om = { ...om, [key]: show }
  }
</script>

{#if omKeys.length}
  <div class="chrome">
    <Button class="om" action={expanded ? 'OM −' : 'OM +'} aria-label="Optionally maximal settings"
      aria-expanded={expanded} onclick={() => expanded = !expanded} />
    {#if expanded}
      <div class="options">
        {#each omKeys as key (key)}
          <OptionRow name={key.toUpperCase()} bind:selected={() => !!om[key], show => setOm(key, show)} />
        {/each}
        {#if children}{@render children()}{/if}
      </div>
    {/if}
  </div>
{/if}

<style>
  .chrome { display: grid; gap: 4px; width: 100%; max-width: 100%; }
  .chrome :global(.om) { justify-self: start; }
  .options {
    --tt-option-width: 100%;
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 160px), 1fr));
    gap: 0 8px;
    width: 100%;
    max-width: 100%;
  }
</style>
