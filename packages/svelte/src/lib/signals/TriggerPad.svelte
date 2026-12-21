<script module lang="ts">
  import type { HTMLButtonAttributes } from 'svelte/elements'
  import type { Part, Regions, RootProps } from '../types.js'
  import type { BindingProps } from '../readouts/Binding.svelte'

  export type TriggerPadReading = Readonly<{ action: string; active: boolean; disabled: boolean }>
  export type TriggerPadOM = {
    binding?: Part<TriggerPadReading, BindingProps>
    /** Previous pressure (0…1), hold (seconds) and configured repeat rate (Hz). */
    pressure?: Part<TriggerPadReading, number>
    hold?: Part<TriggerPadReading, number>
    repeat?: Part<TriggerPadReading, number>
  }
  type Native = Omit<HTMLButtonAttributes, keyof RootProps | 'children' | 'type' | 'disabled'>
  export type TriggerPadProps = Native & RootProps & Regions<TriggerPadReading> & {
    action: string
    shortcut?: string
    disabled?: boolean
    om?: false | TriggerPadOM
    onhit?: (hit: { pressure: number | null; source: 'keyboard' | 'pointer' }) => void
    onrelease?: (release: { held: number; cancelled: boolean }) => void
  }
</script>

<script lang="ts">
  import { onDestroy } from 'svelte'
  import Frame from '../internal/Frame.svelte'
  import Binding from '../readouts/Binding.svelte'
  import Label from '../readouts/Label.svelte'
  import Meter from '../readouts/Meter.svelte'
  import Value from '../readouts/Value.svelte'
  import corners from '../assets/dc92ef6592ba387a.svg'
  import hoverCorners from '../assets/fc04d50112de8c7b.svg'

  let {
    action, shortcut, disabled = false, om, class: className, style,
    above, below, leading, trailing, onhit, onrelease, onpointerdown, onpointerup,
    onpointercancel, onlostpointercapture, onkeydown, onkeyup, onblur, onclick, ...native
  }: TriggerPadProps = $props()

  // A numeric owner is a pointer ID. A string is the physical key that started the hold.
  let strike = $state.raw<{ owner: number | string; start: number; button: HTMLButtonElement }>()
  const reading: TriggerPadReading = $derived({ action, active: !!strike, disabled })

  function hit(button: HTMLButtonElement, owner: string | number, pressure: number | null) {
    if (disabled || strike) return
    strike = { button, owner, start: performance.now() }
    onhit?.({ pressure, source: typeof owner === 'number' ? 'pointer' : 'keyboard' })
  }

  function release(cancelled: boolean) {
    if (!strike) return
    const { owner, start, button } = strike
    strike = undefined
    if (typeof owner === 'number' && button.hasPointerCapture?.(owner)) {
      button.releasePointerCapture(owner)
    }
    onrelease?.({ held: (performance.now() - start) / 1000, cancelled })
  }

  $effect(() => { if (disabled) release(true) })
  onDestroy(() => release(true))
</script>

<svelte:window onblur={() => release(true)} />

<Frame family="TriggerPad" {reading} class={className} {style} {above} {below} {leading} {trailing}>
  <div class="stack">
    <div class="row">
      <button
        aria-keyshortcuts={shortcut}
        {...native} type="button" {disabled} data-part="control" data-active={!!strike}
        onpointerdown={event => {
          onpointerdown?.(event)
          if (event.defaultPrevented || disabled || strike || event.button !== 0) return
          const { currentTarget, pointerId, pressure } = event
          try {
            currentTarget.setPointerCapture?.(pointerId)
          } catch (error) {
            if (!(error instanceof DOMException && error.name === 'NotFoundError')) throw error
          }
          hit(currentTarget, pointerId, Number.isFinite(pressure) ? Math.max(0, Math.min(1, pressure)) : null)
        }}
        onpointerup={event => {
          if (strike?.owner === event.pointerId) release(false)
          onpointerup?.(event)
        }}
        onpointercancel={event => {
          if (strike?.owner === event.pointerId) release(true)
          onpointercancel?.(event)
        }}
        onlostpointercapture={event => {
          if (strike?.owner === event.pointerId) release(true)
          onlostpointercapture?.(event)
        }}
        onkeydown={event => {
          onkeydown?.(event)
          if (event.defaultPrevented || event.isComposing || event.metaKey || event.ctrlKey || event.altKey) return
          const key = event.key.toLowerCase()
          if (key !== ' ' && key !== 'enter' && key !== shortcut?.toLowerCase()) return
          event.preventDefault()
          if (!event.repeat) hit(event.currentTarget, event.code || key, null)
        }}
        onkeyup={event => {
          if (strike?.owner === (event.code || event.key.toLowerCase())) {
            event.preventDefault()
            release(false)
          }
          onkeyup?.(event)
        }}
        onblur={event => {
          release(true)
          onblur?.(event)
        }}
        onclick={event => {
          onclick?.(event)
          // Assistive technology may send only a click.
          if (!event.defaultPrevented && event.detail === 0 && !strike) {
            hit(event.currentTarget, 'click', null)
            release(false)
          }
        }}
      >
        <span data-part="face" style:--corners={`url("${corners}")`} style:--hover={`url("${hoverCorners}")`}>
          <span>{action}</span>
        </span>
      </button>
      {#if om && om.binding}
        <div data-part="binding">
          {#if typeof om.binding === 'function'}{@render om.binding(reading)}
          {:else}<Binding {...om.binding} />{/if}
        </div>
      {/if}
      {#if om}
        <div class="timing">
          {#each ['hold', 'repeat'] as name}
            {@const part = name === 'hold' ? om.hold : om.repeat}
            {#if typeof part === 'function'}
              {@render part(reading)}
            {:else if typeof part === 'number'}
              <div data-part={name}>
                <Value treatment="plain" value={name === 'hold' ? part.toFixed(2) : part}
                  om={name === 'hold' ? { prefix: 'LAST HOLD', unit: 's' } : { prefix: 'REPEAT', unit: 'Hz' }} />
              </div>
            {/if}
          {/each}
        </div>
      {/if}
    </div>
    {#if om && typeof om.pressure === 'function'}
      {@render om.pressure(reading)}
    {:else if om && typeof om.pressure === 'number'}
      {@const level = Math.max(0, Math.min(1, om.pressure))}
      <div data-part="pressure">
        <Label tone="muted" text="LAST PRESSURE" />
        <div class="level">
          <Meter aria-label="Last pressure" value={level} max={1} fill="segmented" om={false} />
          <Value treatment="plain" value={Math.round(level * 100)} om={{ unit: '%' }} />
        </div>
      </div>
    {/if}
  </div>
</Frame>

<style>
  .stack, .timing, [data-part="pressure"] { display: flex; flex-direction: column; align-items: start; }
  .stack { gap: 12px; }
  .row { display: flex; align-items: center; gap: 8px; }
  .timing { gap: 6px; margin-left: 8px; }
  .timing:empty { display: none; }
  [data-part="pressure"] { gap: 4px; --tt-label-tracking: 1px; }
  .level { display: flex; align-items: start; gap: 4px; }
  .level :global([data-totem="Meter"]) { margin-top: 2px; }

  button {
    position: relative;
    appearance: none;
    width: 64px;
    height: 64px;
    border: 0;
    border-radius: 0;
    margin: 0;
    padding: 0;
    background: transparent;
    font: inherit;
    letter-spacing: inherit;
    color: inherit;
    cursor: pointer;
    touch-action: none;
    user-select: none;
  }
  [data-part="face"] {
    position: absolute;
    left: 5px;
    top: 4px;
    width: 54px;
    height: 54px;
    background: var(--tt-panel);
    box-shadow: inset 0 0 0 1px var(--tt-line), 0 2px var(--tt-line);
  }
  [data-part="face"]::before {
    content: '';
    position: absolute;
    inset: 0;
    background: var(--art, var(--corners)) center / contain no-repeat;
  }
  [data-part="face"] span {
    display: block;
    margin: 21px 3px 0;
    position: relative;
    left: 0.5px;
    -webkit-font-smoothing: antialiased;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    text-align: center;
  }
  @media (hover: hover) {
    button:enabled:hover:where(:not(:focus-visible, [data-active="true"])) {
      background: var(--tt-panel);
      color: var(--tt-pink);
    }
    button:enabled:hover:where(:not(:focus-visible)) [data-part="face"] {
      --art: var(--hover);
    }
  }
  button:focus-visible { outline: 1px solid var(--tt-pink); outline-offset: -1px; }
  button[data-active="true"] { outline: none; }
  button[data-active="true"] [data-part="face"] {
    top: 6px;
    background: var(--tt-pink);
    box-shadow: none;
    color: var(--tt-ink);
  }
  button[data-active="true"] [data-part="face"]::before { display: none; }
  button:disabled { filter: opacity(44%); cursor: default; }
</style>
