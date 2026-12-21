<script module lang="ts">
  import type { HTMLButtonAttributes } from 'svelte/elements'
  import type { Part, Region, Regions, RootProps } from '../types.js'
  import type { LabelProps } from '../readouts/Label.svelte'
  import type { BindingProps } from '../readouts/Binding.svelte'
  import type { LiveProps } from '../readouts/Live.svelte'
  import type { TimeProps } from '../readouts/Time.svelte'
  import type { ValueProps } from '../readouts/Value.svelte'

  export type ButtonReading = Readonly<{
    action: string
    type: 'button' | 'submit' | 'reset'
    disabled: boolean
  }>
  type Detail = Region<ButtonReading> | false
  export type ButtonOM = {
    id?: Part<ButtonReading, string | LabelProps>
    binding?: Part<ButtonReading, BindingProps>
    activity?: Part<ButtonReading, LiveProps>
    target?: string | Detail
    count?: number | Part<ButtonReading, ValueProps>
    lastTrigger?: Part<ButtonReading, TimeProps>
  }
  type Native = Omit<HTMLButtonAttributes, keyof RootProps | 'children' | 'type' | 'disabled'>
  export type ButtonProps = Native & RootProps & Regions<ButtonReading> & {
    action: string
    type?: ButtonReading['type']
    disabled?: boolean
    om?: false | ButtonOM
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import Label from '../readouts/Label.svelte'
  import Binding from '../readouts/Binding.svelte'
  import Live from '../readouts/Live.svelte'
  import Time from '../readouts/Time.svelte'
  import Value from '../readouts/Value.svelte'
  import open from '../assets/19c912f19e7a9245.svg'
  import close from '../assets/91f61b402e37f16d.svg'
  import hoverOpen from '../assets/f3981a00abf5312f.svg'
  import hoverClose from '../assets/a40105392ef6f3ef.svg'
  import activeOpen from '../assets/43d283ab1378ccdb.svg'
  import activeClose from '../assets/6b54431ecb64828b.svg'

  let {
    action, type = 'button', disabled = false, om, class: className, style,
    above, below, leading, trailing, ...native
  }: ButtonProps = $props()
  const reading: ButtonReading = $derived({ action, type, disabled })
  const parts = $derived(om || {})
</script>

<Frame family="Button" {reading} class={className} {style} {above} {below} {leading} {trailing}>
  <div class="stack">
    {#if parts.id}
      {#if typeof parts.id === 'function'}
        {@render parts.id(reading)}
      {:else}
        <Label tone="blue" om={{ rule: true }} {...typeof parts.id === 'string' ? { text: parts.id } : parts.id} />
      {/if}
    {/if}
    <div class="group">
      <button {...native} {type} {disabled} data-part="control">
        <span data-part="face"
          style:--open={`url("${open}")`} style:--close={`url("${close}")`}
          style:--hover-open={`url("${hoverOpen}")`} style:--hover-close={`url("${hoverClose}")`}
          style:--active-open={`url("${activeOpen}")`} style:--active-close={`url("${activeClose}")`}
        ><span>{action}</span></span>
      </button>
      {#if parts.binding}
        <div data-part="binding">
          {#if typeof parts.binding === 'function'}{@render parts.binding(reading)}
          {:else}<Binding {...parts.binding} />{/if}
        </div>
      {/if}
    </div>
    {#if typeof parts.activity === 'function'}{@render parts.activity(reading)}
    {:else if parts.activity}<Live {...parts.activity} />{/if}
    {#if typeof parts.target === 'function'}
      {@render parts.target(reading)}
    {:else if typeof parts.target === 'string'}
      <div data-part="target"><span>{parts.target}</span></div>
    {/if}
    {#if typeof parts.count === 'function'}
      {@render parts.count(reading)}
    {:else if parts.count !== undefined && parts.count !== false}
      <div data-part="count">
        <Label text="HITS" tone="muted" />
        <Value {...typeof parts.count === 'number' ? { value: parts.count } : parts.count} />
      </div>
    {/if}
    {#if typeof parts.lastTrigger === 'function'}
      {@render parts.lastTrigger(reading)}
    {:else if parts.lastTrigger}
      <div data-part="last-trigger"><Label text="LAST" tone="muted" /><Time {...parts.lastTrigger} /></div>
    {/if}
  </div>
</Frame>

<style>
  .stack { display: flex; flex-direction: column; align-items: start; gap: 6px; }
  .group { display: flex; align-items: center; gap: 8px; }
  [data-part="binding"] { padding-bottom: 1px; }
  [data-part="count"], [data-part="last-trigger"] { display: flex; gap: 6px; align-items: center; }
  [data-part="target"] { min-height: 28px; padding-inline: 16px 1px; }
  [data-part="target"] span {
    display: block;
    box-sizing: border-box;
    min-width: 61px;
    padding: 0 2px 2px;
    border: 1px solid var(--tt-muted);
    background: var(--tt-ink);
    line-height: 11px;
    white-space: nowrap;
  }

  button {
    display: flex;
    appearance: none;
    border: 0;
    border-radius: 0;
    background: transparent;
    margin: 0;
    padding: 3px;
    font: inherit;
    letter-spacing: inherit;
    color: inherit;
    cursor: pointer;
    touch-action: manipulation;
  }

  [data-part="face"] {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 3px 6px;
    white-space: nowrap;
  }

  [data-part="face"] > span { position: relative; top: 1px; }
  [data-part="face"]::before, [data-part="face"]::after {
    content: '';
    width: 6px;
    height: 15px;
    background: center / 6px 15px no-repeat;
  }
  [data-part="face"]::before { background-image: var(--left, var(--open)); }
  [data-part="face"]::after { background-image: var(--right, var(--close)); }

  @media (hover: hover) {
    button:enabled:hover:where(:not(:focus-visible)) [data-part="face"] {
      --left: var(--hover-open);
      --right: var(--hover-close);
      background: var(--tt-panel);
      color: var(--tt-pink);
    }
  }

  button:focus-visible { outline: 1px solid var(--tt-pink); outline-offset: -1px; }
  button:enabled:active { outline: none; }
  button:enabled:active [data-part="face"] {
    --left: var(--active-open);
    --right: var(--active-close);
    background: var(--tt-pink);
    color: var(--tt-ink);
    padding-block: 4px 2px;
  }
  button:disabled { filter: opacity(44%); cursor: default; }
</style>
