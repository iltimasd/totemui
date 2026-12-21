<script module lang="ts">
  import type { Snippet } from 'svelte'
  import type { HTMLAttributes } from 'svelte/elements'
  import type { Edit, Owned, Part, Regions, RootProps } from '../types.js'
  import type { BindingProps } from '../readouts/Binding.svelte'
  import type { SparklineProps } from '../readouts/Sparkline.svelte'
  import type { LabelProps } from '../readouts/Label.svelte'
  import type { ValueProps } from '../readouts/Value.svelte'

  export type SelectorOption = Readonly<{
    id: string
    label: string
    code?: string
    description?: string
    disabled?: boolean
  }>
  export type SelectorReading = Readonly<{
    label: string
    value: string
    selected: SelectorOption | undefined
    options: readonly SelectorOption[]
    disabled: boolean
  }>
  type Caption = string | Part<SelectorReading, LabelProps>
  export type SelectorOM = {
    label?: Part<SelectorReading, Owned<LabelProps, 'text'>>
    bindings?: Part<SelectorReading, readonly BindingProps[]>
    description?: true | Caption
    mode?: Caption
    preview?: Part<SelectorReading, ValueProps>
    trend?: Part<SelectorReading, SparklineProps>
    previous?: Caption
  }
  type Native = Omit<HTMLAttributes<HTMLDivElement>, keyof RootProps | 'children' | 'role' | 'tabindex'>
  export type SelectorProps = Native & RootProps & Regions<SelectorReading> & {
    label: string
    value: string
    options: readonly SelectorOption[]
    columns?: number
    option?: Snippet<[SelectorOption, boolean]>
    disabled?: boolean
    om?: false | SelectorOM
    oncommit?: (value: string, edit: Edit) => void
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import Label from '../readouts/Label.svelte'
  import Binding from '../readouts/Binding.svelte'
  import Sparkline from '../readouts/Sparkline.svelte'
  import Value from '../readouts/Value.svelte'

  let {
    label, value = $bindable(), options, columns, option, disabled = false, om, oncommit,
    class: className, style, above, leading, trailing, below, onkeydown, ...native
  }: SelectorProps = $props()

  const selected = $derived(options.find(item => item.id === value))
  const entry = $derived(selected && !selected.disabled ? selected : options.find(item => !item.disabled))
  const reading: SelectorReading = $derived({ label, value, options, selected, disabled })
  const parts = $derived(om || {})

  function choose(id: string, originalEvent: MouseEvent | KeyboardEvent) {
    if (disabled || id === value) return
    value = id
    const source = originalEvent instanceof KeyboardEvent || originalEvent.detail === 0 ? 'keyboard' : 'pointer'
    oncommit?.(id, { originalEvent, source })
  }

  function navigate(event: KeyboardEvent & { currentTarget: HTMLDivElement }) {
    onkeydown?.(event)
    if (disabled || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
    const radios = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>(':scope > button:enabled'))
    const index = radios.findIndex(button => button === event.target)
    if (index < 0) return
    let next: number
    switch (event.key) {
      case 'Home': next = 0; break
      case 'End': next = radios.length - 1; break
      case 'ArrowLeft':
      case 'ArrowUp': next = (index + radios.length - 1) % radios.length; break
      case 'ArrowRight':
      case 'ArrowDown': next = (index + 1) % radios.length; break
      default: return
    }
    event.preventDefault()
    const target = radios[next]
    target.focus()
    choose(target.value, event)
  }
</script>

{#snippet caption(name: 'description' | 'mode' | 'previous', part: Caption | undefined)}
  {#if typeof part === 'function'}
    {@render part(reading)}
  {:else if part !== undefined && part !== false}
    <div data-part={name} class="caption">
      {#if name !== 'description'}
        <Label tone="muted" text={name === 'mode' ? 'MODE' : 'PREV'} />
      {/if}
      <Label tone={name === 'mode' ? 'green' : name === 'previous' ? 'pink' : 'muted'}
        {...typeof part === 'string' ? { text: part } : part} />
    </div>
  {/if}
{/snippet}

<Frame class={className} {style} {above} {leading} {trailing} {below} family="Selector" {reading}>
  <div class="selector">
    {#if typeof parts.label === 'function'}
      {@render parts.label(reading)}
    {:else if parts.label}
      <Label tone="muted" {...parts.label === true ? {} : parts.label} text={label} />
    {/if}

    <div aria-label={label} {...native} role="radiogroup" aria-disabled={disabled} tabindex="-1"
      style:grid-template-columns={`repeat(${columns ?? options.length}, auto)`} onkeydown={navigate}>
      {#each options as item (item.id)}
        {@const checked = item.id === value}
        <button type="button" role="radio" aria-checked={checked} aria-label={item.label}
          title={item.description} value={item.id} disabled={disabled || item.disabled}
          tabindex={!disabled && item === entry ? 0 : -1}
          onclick={(event) => {
            event.currentTarget.focus()
            choose(item.id, event)
          }}>
          <span class="face" class:coded={item.code !== undefined && !option}>
            {#if option}
              {@render option(item, checked)}
            {:else}
              {#if item.code !== undefined}<span class="code">{item.code}</span>{/if}
              <span class="text">{item.label}</span>
            {/if}
          </span>
        </button>
      {/each}
    </div>

    {#if typeof parts.bindings === 'function'}
      {@render parts.bindings(reading)}
    {:else if parts.bindings && parts.bindings.length}
      <div data-part="bindings">
        {#each parts.bindings as binding}<Binding {...binding} />{/each}
      </div>
    {/if}
    {@render caption('description', parts.description === true ? selected?.description : parts.description)}
    {@render caption('mode', parts.mode)}
    {#if typeof parts.preview === 'function'}
      {@render parts.preview(reading)}
    {:else if parts.preview}
      <Value treatment="plain" {...parts.preview} />
    {/if}
    {#if typeof parts.trend === 'function'}
      {@render parts.trend(reading)}
    {:else if parts.trend}
      <Sparkline {...parts.trend} om={parts.trend.om === false ? false : {
        ...parts.trend.om, latest: parts.trend.om?.latest ?? false
      }} />
    {/if}
    {@render caption('previous', parts.previous)}
  </div>
</Frame>

<style>
  .selector {
    display: flex;
    flex-direction: column;
    align-items: start;
    gap: var(--tt-gap);
  }

  .caption, [data-part="bindings"] { display: flex; gap: 6px; }
  [role="radiogroup"] { display: grid; gap: 4px; }

  button {
    display: flex;
    appearance: none;
    font: inherit;
    letter-spacing: inherit;
    white-space: nowrap;
    color: var(--tt-paper);
    background: var(--tt-ink);
    border: 1px solid var(--tt-line);
    border-radius: 0;
    padding: 2px;
    cursor: pointer;
    outline: none;
  }

  .face {
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
    box-sizing: border-box;
    gap: 6px;
    padding: 4px;
  }

  .coded { min-width: 74px; padding: 6px; }
  .text { position: relative; top: 1px; }
  .code { padding: 3px 4px 1px; color: var(--tt-muted); }

  button:disabled { filter: opacity(44%); cursor: default; }
  button[aria-checked="true"] {
    color: var(--tt-ink);
    background: var(--tt-blue);
    border-color: var(--tt-blue);
  }
  [aria-checked="true"] .face { background: var(--tt-blue); }
  [aria-checked="true"] .code { background: var(--tt-ink); color: var(--tt-blue); }

  :where([role="radiogroup"]:hover) button[aria-checked="true"]:enabled { border-color: var(--tt-paper); }
  [role="radiogroup"] button:focus-visible:enabled {
    border-color: var(--tt-blue);
    background: var(--tt-ink);
  }
  [role="radiogroup"] button:active:enabled {
    border-color: var(--tt-blue);
    background: var(--tt-blue);
  }
  button:active:enabled .face { background: var(--tt-ink); color: var(--tt-blue); }
  button:active:enabled .code { background: var(--tt-blue); color: var(--tt-ink); }
</style>
