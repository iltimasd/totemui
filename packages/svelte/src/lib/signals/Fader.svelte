<script module lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements'
  import type { Edit, Orientation, Owned, Part, Regions, RootProps } from '../types.js'
  import type { LabelProps } from '../readouts/Label.svelte'
  import type { ValueProps } from '../readouts/Value.svelte'
  import type { ScaleProps } from '../readouts/Scale.svelte'
  import type { MeterProps } from '../readouts/Meter.svelte'
  import type { DeltaProps } from '../readouts/Delta.svelte'
  import type { BindingProps } from '../readouts/Binding.svelte'
  import type { SparklineProps } from '../readouts/Sparkline.svelte'

  export type FaderReading = Readonly<{
    label: string
    value: number
    min: number
    max: number
    step: number
    fraction: number
    orientation: Orientation
    active: boolean
    disabled: boolean
  }>
  export type FaderOM = {
    label?: Part<FaderReading, Owned<LabelProps, 'text'>>
    value?: Part<FaderReading, Owned<ValueProps, 'value'>>
    scale?: Part<FaderReading, Owned<ScaleProps, 'min' | 'max' | 'orientation'>>
    meter?: Part<FaderReading, MeterProps>
    peak?: Part<FaderReading, number>
    delta?: Part<FaderReading, Owned<DeltaProps, 'current'>>
    history?: Part<FaderReading, SparklineProps>
    binding?: Part<FaderReading, BindingProps>
  }
  type Native = Omit<HTMLInputAttributes, keyof RootProps | 'type' | 'children' | 'value' |
    'defaultValue' | 'min' | 'max' | 'step' | 'disabled' | 'orientation'>
  export type FaderProps = Native & RootProps & Regions<FaderReading> & {
    label: string
    value: number
    min?: number
    max?: number
    step?: number
    disabled?: boolean
    orientation?: Orientation
    om?: false | FaderOM
    oncommit?: (value: number, edit: Edit) => void
  }

  const keys = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'])

</script>

<script lang="ts">
  import { setting } from '../internal/range.js'
  import { untrack } from 'svelte'
  import Frame from '../internal/Frame.svelte'
  import Label from '../readouts/Label.svelte'
  import Value from '../readouts/Value.svelte'
  import Scale from '../readouts/Scale.svelte'
  import Meter from '../readouts/Meter.svelte'
  import Delta from '../readouts/Delta.svelte'
  import Sparkline from '../readouts/Sparkline.svelte'
  import Binding from '../readouts/Binding.svelte'
  import horizontal from '../assets/446ffa074288f18a.svg'
  import horizontalHover from '../assets/53e9f1d8eaeaaac7.svg'
  import horizontalFocus from '../assets/2d19869bce82fd01.svg'
  import horizontalActive from '../assets/70208a33320c06fe.svg'
  import horizontalDisabled from '../assets/cf8adb8d4a93d1a2.svg'
  import upright from '../assets/52afd5ad3de821e2.svg'
  import uprightHover from '../assets/db8decfb6897bcc7.svg'
  import uprightFocus from '../assets/562e339ece3546c3.svg'
  import uprightActive from '../assets/f66428b4ae402695.svg'
  import uprightDisabled from '../assets/7a04b30e970e5d08.svg'

  let {
    label, value = $bindable(), min = 0, max = 100, step = 1, orientation = 'horizontal',
    disabled = false, om, oncommit, class: className, style, above, below, leading, trailing,
    onpointerdown, onpointerup, onpointercancel, onkeydown, onkeyup, onblur, ...native
  }: FaderProps = $props()

  type Gesture = { start: number; pointer?: number; cancelled?: boolean }
  let gesture = $state.raw<Gesture>()
  const active = $derived(!!gesture && !gesture.cancelled && !disabled)
  const vertical = $derived(orientation === 'vertical')
  const current = $derived(setting(value, min, max, step))
  const initial = untrack(() => current)
  const fraction = $derived((current - min) / (max - min))
  const reading: FaderReading = $derived({
    label, value: current, min, max, step, fraction, orientation, active, disabled
  })
  const parts = $derived(om || {})
  const unit = $derived(typeof parts.value === 'object' && parts.value.om && parts.value.om.unit)

  function finish(originalEvent: Event, cancel = false) {
    const edit = gesture
    gesture = undefined
    if (!edit) return
    if (cancel || edit.cancelled || disabled) value = edit.start
    else if (current !== edit.start) {
      oncommit?.(current, { originalEvent, source: edit.pointer === undefined ? 'keyboard' : 'pointer' })
    }
  }
</script>

<Frame class={className} {style} {above} {below} {leading} {trailing} family="Fader" {reading}>
  <div class="fader" class:vertical>
    {#if typeof parts.label === 'function'}
      {@render parts.label(reading)}
    {:else if parts.label}
      <Label {...parts.label === true ? {} : parts.label} text={label} />
    {/if}
    {#if typeof parts.value === 'function'}
      {@render parts.value(reading)}
    {:else if parts.value}
      <Value {...parts.value === true ? {} : parts.value} value={current} />
    {/if}

    {#if typeof parts.binding === 'function'}
      {@render parts.binding(reading)}
    {:else if parts.binding}
      <Binding {...parts.binding} />
    {/if}
    <div class="group">
      <span data-part="control" class:active
        style:--offset={Math.round(180 * fraction) + 'px'}
        style:--idle={`url("${vertical ? upright : horizontal}")`}
        style:--hover={`url("${vertical ? uprightHover : horizontalHover}")`}
        style:--focus={`url("${vertical ? uprightFocus : horizontalFocus}")`}
        style:--active={`url("${vertical ? uprightActive : horizontalActive}")`}
        style:--disabled={`url("${vertical ? uprightDisabled : horizontalDisabled}")`}
      >
        <input
          {...native} type="range" {min} {max} {step} {disabled}
          aria-label={native['aria-label'] ?? label} aria-orientation={orientation}
          defaultValue={initial}
          bind:value={() => current, next => value = gesture?.cancelled ? gesture.start : next}
          onpointerdown={event => {
            onpointerdown?.(event)
            if (!disabled && !event.defaultPrevented && event.button === 0 && !gesture) {
              gesture = { start: current, pointer: event.pointerId }
            }
          }}
          onpointerup={event => {
            if (gesture?.pointer === event.pointerId) finish(event)
            onpointerup?.(event)
          }}
          onpointercancel={event => {
            if (gesture?.pointer === event.pointerId) finish(event, true)
            onpointercancel?.(event)
          }}
          onkeydown={event => {
            onkeydown?.(event)
            if (disabled || event.defaultPrevented) return
            if (gesture && event.key === 'Escape') {
              value = gesture.start
              gesture = { ...gesture, cancelled: true }
            } else if (keys.has(event.key)) {
              if (gesture?.cancelled || gesture?.pointer !== undefined) event.preventDefault()
              else gesture ??= { start: current }
            }
          }}
          onkeyup={event => {
            if (keys.has(event.key) && gesture?.pointer === undefined) finish(event)
            onkeyup?.(event)
          }}
          onblur={event => {
            finish(event)
            onblur?.(event)
          }}
        />
        <span data-part="rail" aria-hidden="true"></span>
        <span data-part="handle" aria-hidden="true"></span>
      </span>
      {#if typeof parts.scale === 'function'}
        {@render parts.scale(reading)}
      {:else if parts.scale}
        <Scale {...parts.scale === true ? {} : parts.scale} {min} {max} {orientation} />
      {/if}
    </div>

    {#if typeof parts.history === 'function'}
      {@render parts.history(reading)}
    {:else if parts.history}
      <Sparkline {...parts.history} om={parts.history.om === false ? false : {
        ...parts.history.om, latest: parts.history.om?.latest ?? false
      }} />
    {/if}
    {#if typeof parts.meter === 'function'}
      {@render parts.meter(reading)}
    {:else if parts.meter}
      <div data-part="output">
        <Label text="OUT" tone="muted" />
        <Meter {...parts.meter} om={parts.meter.om === false ? false : { ...parts.meter.om, scale: parts.meter.om?.scale ?? false }} />
      </div>
    {/if}
    {#if typeof parts.peak === 'function'}
      {@render parts.peak(reading)}
    {:else if typeof parts.peak === 'number'}
      <Value value={parts.peak} treatment="plain" om={{ prefix: 'PEAK', unit: typeof unit === 'string' ? unit : false }} />
    {/if}
    {#if typeof parts.delta === 'function'}
      {@render parts.delta(reading)}
    {:else if parts.delta}
      <Delta {...parts.delta} current={current} />
    {/if}
  </div>
</Frame>

<style>
  .fader, .group, [data-part="output"] {
    display: flex;
    align-items: flex-start;
    flex-direction: column;
    gap: 4px;
  }
  .fader { gap: 6px 12px; --tt-label-tracking: 1px; }
  .fader:not(.vertical) { width: 181px; flex-flow: row wrap; }
  .group { gap: 2px; flex: none; }
  .vertical .group { flex-direction: row; }
  [data-part="control"] {
    position: relative;
    width: 181px;
    height: 20px;
    color: var(--tt-muted);
    --art: var(--idle);
  }
  .vertical [data-part="control"] { width: 20px; height: 181px; }
  input {
    position: absolute;
    inset: 0;
    margin: 0;
    padding: 0;
    border: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    appearance: none;
    cursor: pointer;
    direction: ltr;
    touch-action: none;
  }
  input::-webkit-slider-thumb { appearance: none; width: 1px; height: 1px; }
  input::-moz-range-thumb { border: 0; width: 1px; height: 1px; }
  .vertical input { writing-mode: vertical-lr; direction: rtl; }
  input:disabled { cursor: default; }
  [data-part="control"]:hover {
    --art: var(--hover);
    color: var(--tt-paper);
    background: var(--tt-panel);
  }
  [data-part="control"]:has(input:focus-visible) {
    --art: var(--focus);
    color: var(--tt-muted);
    background: transparent;
    outline: 1px solid var(--tt-pink);
    outline-offset: -1px;
  }
  [data-part="control"].active, [data-part="control"]:has(input:disabled) {
    --art: var(--active);
    color: var(--tt-muted);
    background: transparent;
    outline: none;
  }
  [data-part="control"]:has(input:disabled) { --art: var(--disabled); }
  input:disabled + [data-part="rail"] { opacity: .44; }
  [data-part="rail"], [data-part="handle"] { position: absolute; pointer-events: none; }
  [data-part="rail"] {
    inset: 8px 0 7px;
    border-inline: 1px solid;
    background: linear-gradient(currentColor, currentColor) center / 100% 1px no-repeat;
    mask: linear-gradient(to right, black calc(var(--offset) - 7px), transparent 0 calc(var(--offset) + 8px), black 0);
  }
  .vertical [data-part="rail"] {
    inset: 0 7px 0 8px;
    border-inline: 0;
    border-block: 1px solid;
    background-size: 1px 100%;
    mask-image: linear-gradient(to top, black calc(var(--offset) - 7px), transparent 0 calc(var(--offset) + 8px), black 0);
  }
  /* Each 15px crop includes the diamond, its cutout and the rail through its center. */
  [data-part="handle"] {
    width: 15px;
    height: 15px;
    left: calc(var(--offset) - 7px);
    top: 3px;
    background: var(--art) -119px -3px no-repeat;
  }
  .vertical [data-part="handle"] {
    left: 3px;
    top: auto;
    bottom: calc(var(--offset) - 7px);
    background-position: -3px -47px;
  }
</style>
