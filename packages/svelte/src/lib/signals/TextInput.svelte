<script module lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements'
  import type { Edit, Owned, Part, Region, Regions, RootProps } from '../types.js'
  import type { BindingProps } from '../readouts/Binding.svelte'
  import type { CounterProps } from '../readouts/Counter.svelte'
  import type { LabelProps } from '../readouts/Label.svelte'
  import type { MeterProps } from '../readouts/Meter.svelte'
  import type { TimeProps } from '../readouts/Time.svelte'

  export type TextInputReading = Readonly<{
    label: string
    value: string
    disabled: boolean
    status: 'READY' | 'DRAFT' | 'LOCKED'
  }>
  export type TextInputOM = {
    label?: Part<TextInputReading, Owned<LabelProps, 'text'>>
    shortcut?: Part<TextInputReading, BindingProps>
    tokenCount?: Part<TextInputReading, CounterProps>
    mode?: Part<TextInputReading, string | LabelProps>
    budget?: Part<TextInputReading, MeterProps>
    target?: Part<TextInputReading, string | LabelProps>
    lastSubmission?: Part<TextInputReading, TimeProps>
    trace?: false | Region<TextInputReading>
  }
  type Native = Omit<HTMLInputAttributes, keyof RootProps | 'children' | 'type' | 'value' | 'disabled' | 'role'>
  export type TextInputProps = Native & RootProps & Regions<TextInputReading> & {
    label: string
    value: string
    disabled?: boolean
    om?: false | TextInputOM
    oncommit?: (value: string, edit: Edit) => void
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import Binding from '../readouts/Binding.svelte'
  import Counter from '../readouts/Counter.svelte'
  import Label from '../readouts/Label.svelte'
  import Meter from '../readouts/Meter.svelte'
  import Time from '../readouts/Time.svelte'

  let {
    id, label, value = $bindable(), disabled = false, om, oncommit,
    onfocus, onblur, onselectionchange, onchange,
    class: className, style, above, below, leading, trailing, ...native
  }: TextInputProps = $props()
  const parts = $derived(om || {})
  let focused = $state(false)
  let selected = $state(false)
  const status = $derived(disabled ? 'LOCKED' : focused && !selected ? 'DRAFT' : 'READY')
  const reading: TextInputReading = $derived({ label, value, disabled, status })

  function readSelection(input: HTMLInputElement) {
    selected = input.selectionStart !== input.selectionEnd
  }
</script>

{#snippet caption(name: 'mode' | 'target')}
  {@const part = parts[name]}
  {#if typeof part === 'function'}
    {@render part(reading)}
  {:else if part !== undefined && part !== false}
    <div data-part={name}>
      <Label text={name === 'mode' ? 'MODE' : 'TO'} tone="muted" />
      <Label tone={name === 'mode' ? 'green' : 'paper'} {...typeof part === 'string' ? { text: part } : part} />
    </div>
  {/if}
{/snippet}

<Frame family="TextInput" {reading} class={className} {style} {above} {below} {leading} {trailing}>
  <div class="stack">
    <label class="input">
      {#if parts.label}
        <span data-part="label">
          {#if typeof parts.label === 'function'}{@render parts.label(reading)}
          {:else}<Label tone="muted" {...parts.label === true ? {} : parts.label} text={label} />{/if}
        </span>
      {/if}
      <span class="field" class:draft={status === 'DRAFT'}>
        <span class="line">
          <input {...native} {id} type="text" data-part="control" aria-label={native['aria-label'] ?? label}
            bind:value {disabled}
            onfocus={(event) => {
              focused = true
              onfocus?.(event)
              readSelection(event.currentTarget)
            }}
            onblur={(event) => {
              focused = false
              onblur?.(event)
            }}
            onselectionchange={(event) => {
              readSelection(event.currentTarget)
              onselectionchange?.(event)
            }}
            onchange={(event) => {
              const next = event.currentTarget.value
              onchange?.(event)
              if (!disabled && !event.defaultPrevented) oncommit?.(next, { source: 'text', originalEvent: event })
            }}
          />
        </span>
        <span aria-hidden="true" data-part="status">
          <Label text={status} tone={disabled ? 'muted' : status === 'DRAFT' ? 'pink' : 'blue'} />
        </span>
      </span>
    </label>
    {#if typeof parts.tokenCount === 'function'}{@render parts.tokenCount(reading)}
    {:else if parts.tokenCount}
      <div data-part="token-count"><Counter {...parts.tokenCount} /><Label tone="muted" text="TOK" /></div>
    {/if}
    {#if typeof parts.budget === 'function'}{@render parts.budget(reading)}
    {:else if parts.budget}
      <Meter {...parts.budget} om={parts.budget.om === false ? false : { scale: false, ...parts.budget.om }} />
    {/if}
    {@render caption('mode')}
    {@render caption('target')}
    {#if typeof parts.shortcut === 'function'}{@render parts.shortcut(reading)}
    {:else if parts.shortcut}<Binding {...parts.shortcut} />{/if}
    {#if typeof parts.lastSubmission === 'function'}{@render parts.lastSubmission(reading)}
    {:else if parts.lastSubmission}
      <div data-part="last-submission"><Label tone="muted" text="SENT" /><Time {...parts.lastSubmission} /></div>
    {/if}
    {#if parts.trace}{@render parts.trace(reading)}{/if}
  </div>
</Frame>

<style>
  .stack, .input { display: flex; flex-direction: column; align-items: start; gap: 8px; }
  [data-part="label"] { display: flex; }
  .stack > [data-part] { display: flex; align-items: center; gap: 6px; }
  .stack > [data-part]:empty { display: none; }
  .field {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 248px;
    box-sizing: border-box;
    padding: 10px;
    background: var(--tt-ink);
    border: 1px solid var(--tt-line);
    cursor: text;
  }
  /* Keep a whole native selection and caret inside the 13 px text row. */
  .line { display: flex; flex: 1; min-width: 0; height: 13px; overflow: hidden; }
  input {
    appearance: none;
    box-sizing: border-box;
    flex: 1;
    min-width: 0;
    height: 14px;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 0;
    outline: none;
    background: transparent;
    font: inherit;
    text-rendering: geometricPrecision;
    -webkit-font-smoothing: none;
    letter-spacing: inherit;
    color: inherit;
    caret-color: var(--tt-blue);
  }
  input::selection { color: var(--tt-ink); background: var(--tt-blue); }
  input::placeholder { color: var(--tt-muted); opacity: 1; }
  [data-part="status"] { display: flex; user-select: none; --tt-label-tracking: 1px; }
  @media (hover: hover) {
    .field:hover:has(:enabled):not(:focus-within) {
      background: var(--tt-panel);
      border-color: var(--tt-muted);
    }
  }
  .field:focus-within { border-color: var(--tt-blue); }
  .field.draft { background: var(--tt-panel); }
  .field:has(:disabled) { opacity: .44; cursor: default; }
  @media (forced-colors: active) {
    .field:focus-within { outline: 1px solid Highlight; }
  }
</style>
