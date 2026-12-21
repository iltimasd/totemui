<script module lang="ts">
  import type { HTMLButtonAttributes } from 'svelte/elements'
  import type { Edit, Owned, Part, Region, Regions, RootProps } from '../types.js'
  import type { LabelProps } from '../readouts/Label.svelte'
  import type { BindingProps } from '../readouts/Binding.svelte'
  import type { LiveProps } from '../readouts/Live.svelte'
  import type { TimeProps } from '../readouts/Time.svelte'
  import type { StateLampProps } from '../readouts/StateLamp.svelte'

  export type SwitchReading = Readonly<{ label: string; checked: boolean; disabled: boolean }>
  type Detail = false | Region<SwitchReading>
  export type SwitchOM = {
    label?: Part<SwitchReading, Owned<LabelProps, 'text'>>
    binding?: Part<SwitchReading, BindingProps>
    state?: Part<SwitchReading, Owned<StateLampProps, 'state'>>
    activity?: Part<SwitchReading, LiveProps>
    effect?: Detail | string | LabelProps
    lastChange?: Part<SwitchReading, TimeProps>
  }
  type Native = Omit<HTMLButtonAttributes, keyof RootProps | 'children' | 'type' | 'disabled' | 'role' | 'aria-checked'>
  export type SwitchProps = Native & RootProps & Regions<SwitchReading> & {
    label: string
    checked: boolean
    disabled?: boolean
    om?: false | SwitchOM
    oncommit?: (checked: boolean, edit: Edit) => void
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import Label from '../readouts/Label.svelte'
  import Binding from '../readouts/Binding.svelte'
  import Live from '../readouts/Live.svelte'
  import Time from '../readouts/Time.svelte'
  import StateLamp from '../readouts/StateLamp.svelte'
  import contact from '../assets/16b0b14303b51fc1.svg'
  import hoverContact from '../assets/9a71016ac14c09c8.svg'
  import activeContact from '../assets/1b111d24fe5b9e87.svg'

  let {
    label, checked = $bindable(), disabled = false, om, oncommit, onclick,
    class: className, style, above, below, leading, trailing, ...native
  }: SwitchProps = $props()
  const reading: SwitchReading = $derived({ label, checked, disabled })

  const toggle: NonNullable<HTMLButtonAttributes['onclick']> = (event) => {
    onclick?.(event)
    if (disabled || event.defaultPrevented) return
    checked = !checked
    oncommit?.(checked, { source: event.detail ? 'pointer' : 'keyboard', originalEvent: event })
  }
  const parts = $derived(om || {})
</script>

<Frame family="Switch" {reading} class={className} {style} {above} {below} {leading} {trailing}>
  <div class="stack">
    <div class="row">
      <label>
        {#if parts.label}
          <div data-part="label">
            {#if typeof parts.label === 'function'}
              {@render parts.label(reading)}
            {:else}
              <Label {...parts.label === true ? {} : parts.label} text={label} />
            {/if}
          </div>
        {/if}
        <button {...native} type="button" role="switch" data-part="control"
          aria-label={native['aria-label'] ?? label} aria-checked={checked} {disabled} onclick={toggle}
          style:--contact={`url("${contact}")`}
          style:--hover-contact={`url("${hoverContact}")`}
          style:--active-contact={`url("${activeContact}")`}
        >
          <span data-part="contact"></span>
          <span class="input"></span>
          <span class="output"></span>
          <span class="hint"></span>
        </button>
      </label>
      {#if parts.binding}
        <div data-part="binding">
          {#if typeof parts.binding === 'function'}{@render parts.binding(reading)}
          {:else}<Binding {...parts.binding} />{/if}
        </div>
      {/if}
      {#if parts.state}
        <div data-part="state">
          {#if typeof parts.state === 'function'}
            {@render parts.state(reading)}
          {:else}
            <StateLamp {...parts.state === true ? {} : parts.state} state={checked ? 'on' : 'off'} />
          {/if}
        </div>
      {/if}
    </div>
    {#if typeof parts.activity === 'function'}{@render parts.activity(reading)}
    {:else if parts.activity}<Live {...parts.activity} />{/if}
    {#if typeof parts.effect === 'function'}
      {@render parts.effect(reading)}
    {:else if typeof parts.effect === 'string'}
      <Label tone="muted" text={parts.effect} />
    {:else if parts.effect && typeof parts.effect === 'object'}
      <Label tone="muted" {...parts.effect} />
    {/if}
    {#if typeof parts.lastChange === 'function'}
      {@render parts.lastChange(reading)}
    {:else if parts.lastChange}
      <div data-part="last-change"><Label text="CHANGED" tone="muted" /><Time {...parts.lastChange} /></div>
    {/if}
  </div>
</Frame>

<style>
  .stack { display: flex; flex-direction: column; align-items: start; gap: 6px; }
  .row { display: grid; grid-auto-flow: column; align-items: center; column-gap: 8px; }
  label { display: contents; }
  [data-part="label"] { display: flex; grid-row: 1; grid-column: 1 / -1; margin-bottom: 6px; width: max-content; }
  .row:has([data-part="state"], [data-part="binding"]) { grid-template-columns: 52px auto; }
  .row:has([data-part="state"]):has([data-part="binding"]) { grid-template-columns: 52px max-content auto; }
  [data-part="label"]:empty { display: none; }
  [data-part="last-change"] { display: flex; gap: 6px; align-items: center; }
  button, [data-part="binding"], [data-part="state"] { grid-row: 2; }
  [data-part="binding"], [data-part="state"] { display: flex; align-items: center; height: 28px; }
  [data-part="state"] { box-sizing: border-box; padding-bottom: 1px; }
  label:has(:enabled) { cursor: pointer; }
  button {
    position: relative;
    appearance: none;
    width: 52px;
    height: 28px;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
    color: var(--tt-muted);
    cursor: pointer;
    touch-action: manipulation;
  }
  button[aria-checked="true"] { color: var(--tt-green); }
  button::before, button::after {
    content: '';
    position: absolute;
    top: 15px;
    width: 7px;
    height: 2px;
    background: var(--tt-muted);
  }
  button::before { left: 3px; }
  button::after { right: 3px; }
  [data-part="contact"] {
    position: absolute;
    left: 14px;
    top: 6px;
    width: 24px;
    height: 9px;
    background: var(--open, var(--contact)) no-repeat;
  }
  [aria-checked="true"] [data-part="contact"] {
    left: 13px;
    top: 15px;
    width: 26px;
    height: 2px;
    background: currentColor;
  }
  .input, .output {
    position: absolute;
    z-index: 1;
    top: 12px;
    box-sizing: border-box;
    width: 8px;
    height: 8px;
    border: 2px solid;
    background: var(--tt-ink);
  }
  .input { left: 9px; }
  .output { right: 9px; }
  .input::before, [aria-checked="true"] .output::before {
    content: '';
    position: absolute;
    inset: 1px;
    background: currentColor;
  }
  .hint {
    position: absolute;
    left: 24px;
    top: 5px;
    width: 5px;
    height: 2px;
    background: var(--hint, transparent);
  }
  [aria-checked="true"] .hint { top: 9px; }
  @media (hover: hover) {
    button:enabled:hover:where(:not(:focus-visible)) {
      --open: var(--hover-contact);
      --hint: var(--tt-green);
      background: var(--tt-panel);
    }
    button[aria-checked="false"]:enabled:hover:where(:not(:focus-visible)) { color: var(--tt-paper); }
  }
  button:focus-visible { outline: 1px solid var(--tt-green); outline-offset: -1px; }
  button:enabled:active {
    --open: var(--active-contact);
    --hint: var(--tt-green);
    color: var(--tt-paper);
    background: transparent;
    outline: none;
  }
  button[aria-checked="false"]:enabled:active { color: var(--tt-red); }
  button:disabled { filter: opacity(44%); cursor: default; }
</style>
