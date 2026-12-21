<script lang="ts">
  import { Button, OptionRow, Switch, type SwitchReading } from '@totemui/svelte'
  import type { Snippet } from 'svelte'

  let {
    disabled = $bindable(false),
    omKeys = [],
    om = $bindable<Record<string, boolean>>({}),
    idPrefix = 'signal',
    children
  }: {
    disabled: boolean
    omKeys?: readonly string[]
    om?: Record<string, boolean>
    idPrefix?: string
    children?: Snippet
  } = $props()

  let expanded = $state(false)

  function setOm(key: string, show: boolean) {
    om = { ...om, [key]: show }
  }
</script>

{#snippet settingLabel(r: SwitchReading)}
  <span class="muted">{r.label}</span>
{/snippet}

<div class="chrome">
  <Switch id={idPrefix + '-DISABLED'} label="DISABLED" bind:checked={disabled} leading={settingLabel} om={{ state: true }} />
  {#if omKeys.length}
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
  {/if}
</div>

<style>
  .chrome { display: grid; gap: 4px; width: 100%; max-width: 100%; justify-items: start; }
  .muted { color: var(--tt-muted); }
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
