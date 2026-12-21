<script module lang="ts">
  import type { HTMLButtonAttributes } from 'svelte/elements'
  import type { Edit, Part, Regions, RootProps } from '../types.js'
  import type { BindingProps } from '../readouts/Binding.svelte'
  import type { SparklineProps } from '../readouts/Sparkline.svelte'

  export type OptionRowReading = Readonly<{
    name: string
    selected: boolean
    disabled: boolean
  }>
  export type OptionRowOM = {
    binding?: Part<OptionRowReading, BindingProps>
    metadata?: Part<OptionRowReading, { label: string; value: string }>
    /** Percentage points, including zero. */
    confidence?: Part<OptionRowReading, number>
    preview?: Part<OptionRowReading, SparklineProps>
  }
  type Native = Omit<HTMLButtonAttributes, keyof RootProps | 'children' | 'name' | 'type' | 'disabled' | 'aria-pressed'>
  export type OptionRowProps = Native & RootProps & Regions<OptionRowReading> & {
    name: string
    selected: boolean
    disabled?: boolean
    om?: false | OptionRowOM
    oncommit?: (next: boolean, edit: Edit) => void
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import Label from '../readouts/Label.svelte'
  import StateLamp from '../readouts/StateLamp.svelte'
  import Binding from '../readouts/Binding.svelte'
  import Sparkline from '../readouts/Sparkline.svelte'
  import Value from '../readouts/Value.svelte'

  let {
    name, selected = $bindable(), disabled = false, om, oncommit, class: className, style,
    above, below, leading, trailing, onclick, ...native
  }: OptionRowProps = $props()
  const reading: OptionRowReading = $derived({ name, selected, disabled })
  const parts = $derived(om || {})
</script>

<Frame family="OptionRow" {reading} class={className} {style} {above} {below} {leading} {trailing}>
  <div class="stack">
    <button
      {...native}
      type="button"
      {disabled}
      aria-pressed={selected}
      onclick={(event) => {
        if (disabled) return
        onclick?.(event)
        if (event.defaultPrevented || disabled) return
        const next = !selected
        selected = next
        oncommit?.(next, { source: event.detail === 0 ? 'keyboard' : 'pointer', originalEvent: event })
      }}
    >
      <span class="option">
        <span aria-hidden="true"><StateLamp state={selected ? 'selected' : 'off'} om={{ word: false }} /></span>
        <span data-part="name">{name}</span>
      </span>
      {#if parts.binding}
        <span data-part="binding" aria-hidden="true">
          {#if typeof parts.binding === 'function'}{@render parts.binding(reading)}
          {:else}<Binding {...parts.binding} />{/if}
        </span>
      {/if}
    </button>
    {#if parts.metadata}
      <div data-part="metadata">
        {#if typeof parts.metadata === 'function'}
          {@render parts.metadata(reading)}
        {:else}
          <Label text={parts.metadata.label} tone="muted" />
          <Label text={parts.metadata.value} tone="green" />
        {/if}
      </div>
    {/if}
    {#if parts.confidence !== undefined && parts.confidence !== false}
      <div data-part="confidence">
        {#if typeof parts.confidence === 'function'}
          {@render parts.confidence(reading)}
        {:else}
          <Value value={parts.confidence} treatment="plain" om={{ prefix: 'CONFIDENCE', unit: '%' }} />
        {/if}
      </div>
    {/if}
    {#if parts.preview}
      <div data-part="preview">
        {#if typeof parts.preview === 'function'}
          {@render parts.preview(reading)}
        {:else}
          <Sparkline {...parts.preview} plot={parts.preview.plot ?? 'stepped'}
            om={parts.preview.om === false ? false : {
              ...parts.preview.om, latest: parts.preview.om?.latest ?? false
            }} />
        {/if}
      </div>
    {/if}
  </div>
</Frame>

<style>
  .stack, .stack > div {
    display: flex;
    gap: 6px;
  }
  .stack { flex-direction: column; align-items: flex-start; }
  [data-part]:empty { display: none; }

  button {
    appearance: none;
    display: flex;
    align-items: flex-start;
    gap: 8px;
    box-sizing: border-box;
    width: var(--tt-option-width, 165px);
    height: 30px;
    margin: 0;
    padding: 4px 8px;
    border: 0;
    border-radius: 0;
    background: transparent;
    font: inherit;
    letter-spacing: inherit;
    text-align: left;
    color: var(--tt-muted);
    cursor: pointer;
    touch-action: manipulation;
  }

  .option {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;
    min-width: 0;
    overflow: clip;
    padding-top: 4px;
  }

  .option > span:first-child { display: flex; }

  [data-part="name"] {
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    position: relative;
    top: 1px;
  }

  button[aria-pressed="true"] { color: var(--tt-paper); }
  @media (hover: hover) {
    button:enabled:hover:where(:not(:focus-visible)) {
      color: var(--tt-paper);
      background: var(--tt-panel);
    }
  }
  button:focus-visible {
    outline: 1px solid var(--tt-blue);
    outline-offset: -1px;
    padding: 5px 9px;
  }
  button:enabled:active {
    outline: none;
    padding: 5px 8px 4px 10px;
    color: var(--tt-blue);
    background: var(--tt-panel);
    box-shadow: inset 2px 0 var(--tt-blue);
  }
  button:disabled { filter: opacity(44%); cursor: default; }
</style>
