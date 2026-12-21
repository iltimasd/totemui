<script module lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import type { Edit, Owned, Part, Regions, RootProps } from '../types.js'
  import type { LabelProps } from '../readouts/Label.svelte'
  import type { ValueProps } from '../readouts/Value.svelte'
  import type { DeltaProps } from '../readouts/Delta.svelte'
  import type { BindingProps } from '../readouts/Binding.svelte'

  export type EncoderReading = Readonly<{
    label: string
    value: number
    min: number
    max: number
    step: number
    fraction: number
    active: boolean
    disabled: boolean
  }>
  type Display = Owned<ValueProps, 'value'>
  export type EncoderOM = {
    label?: Part<EncoderReading, Owned<LabelProps, 'text'>>
    value?: Part<EncoderReading, Display>
    secondaryValue?: Part<EncoderReading, ValueProps | number>
    limits?: Part<EncoderReading, Display>
    step?: Part<EncoderReading, Display>
    delta?: Part<EncoderReading, Owned<DeltaProps, 'current'>>
    binding?: Part<EncoderReading, BindingProps>
  }
  type Native = Omit<HTMLAttributes<HTMLDivElement>, keyof RootProps | 'children' | 'role' |
    'aria-valuemin' | 'aria-valuemax' | 'aria-valuenow' | 'aria-disabled'>
  export type EncoderProps = Native & RootProps & Regions<EncoderReading> & {
    label: string
    value: number
    min?: number
    max?: number
    step?: number
    sensitivity?: number
    disabled?: boolean
    om?: false | EncoderOM
    oncommit?: (value: number, edit: Edit) => void
  }

  // Sample the 270° sweep in the same 2px blocks as the original indicator.
  function indicator(fraction: number) {
    const angle = (fraction - 0.5) * 1.5 * Math.PI
    const x = Math.round(19 * Math.sin(angle))
    const y = Math.round(-19 * Math.cos(angle))
    const length = Math.max(Math.abs(x), Math.abs(y))
    let path = ''
    for (let i = 1; i <= length; i++) {
      path += `M${21 + Math.round(x * i / length)} ${21 + Math.round(y * i / length)}h2v2h-2Z`
    }
    return { path, x: 20 + x, y: 20 + y }
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import { setting } from '../internal/range.js'
  import Label from '../readouts/Label.svelte'
  import Value from '../readouts/Value.svelte'
  import Delta from '../readouts/Delta.svelte'
  import Binding from '../readouts/Binding.svelte'
  import rotor from '../assets/3d43cb9d16488871.svg'
  import hover from '../assets/b10374f22624d60c.svg'
  import pressed from '../assets/51bee2a1b314e556.svg'

  let {
    label, value = $bindable(), min = 0, max = 100, step = 1, sensitivity = 4,
    disabled = false, om, oncommit, class: className, style, above, below, leading, trailing,
    onpointerdown, onpointermove, onpointerup, onpointercancel, onlostpointercapture,
    onkeydown, onkeyup, onblur, ...native
  }: EncoderProps = $props()

  type Drag = { id: number; target: HTMLDivElement; origin: number }
  let gesture = $state.raw<{ start: number; drag?: Drag }>()
  const active = $derived(!!gesture && !disabled)
  const current = $derived.by(() => {
    if (!Number.isFinite(sensitivity) || sensitivity <= 0) {
      throw new RangeError('Encoder requires a positive finite sensitivity')
    }
    return setting(value, min, max, step)
  })
  const fraction = $derived((current - min) / (max - min))
  const mark = $derived(indicator(fraction))
  const reading: EncoderReading = $derived({
    label, value: current, min, max, step, fraction, active, disabled
  })
  const parts = $derived(om || {})
  const keys = $derived(new Map([
    ['ArrowLeft', current - step], ['ArrowDown', current - step],
    ['ArrowRight', current + step], ['ArrowUp', current + step],
    ['PageUp', current + 10 * step], ['PageDown', current - 10 * step],
    ['Home', min], ['End', max]
  ]))

  function finish(originalEvent?: Event) {
    if (!gesture) return
    const { start, drag } = gesture
    gesture = undefined
    if (drag?.target.hasPointerCapture(drag.id)) drag.target.releasePointerCapture(drag.id)
    if (!originalEvent || disabled) value = start
    else if (current !== start) {
      oncommit?.(current, { originalEvent, source: drag ? 'pointer' : 'keyboard' })
    }
  }

  $effect(() => {
    if (disabled && gesture) finish()
  })
</script>

{#snippet detail(part: true | Display, prefix: string, number: number)}
  {@const options = part === true ? {} : part}
  <Value treatment="plain" {...options} value={number}
    om={options.om === false ? false : { prefix, ...options.om }} />
{/snippet}

<Frame class={className} {style} {above} {below} {leading} {trailing} family="Encoder" {reading}>
  <div class="encoder">
    {#if typeof parts.label === 'function'}
      {@render parts.label(reading)}
    {:else if parts.label}
      <Label {...parts.label === true ? {} : parts.label} text={label} />
    {/if}

    <div {...native} data-part="control" role="slider" class:active
      tabindex={disabled ? -1 : native.tabindex ?? 0}
      aria-label={native['aria-label'] ?? label}
      aria-disabled={disabled} aria-valuemin={min} aria-valuemax={max} aria-valuenow={current}
      style:--idle={`url("${rotor}")`}
      style:--hover={`url("${hover}")`}
      style:--pressed={`url("${pressed}")`}
      onpointerdown={event => {
        onpointerdown?.(event)
        if (disabled || event.defaultPrevented || event.button !== 0 || gesture) return
        const target = event.currentTarget
        target.focus({ preventScroll: true })
        target.setPointerCapture(event.pointerId)
        gesture = {
          start: current,
          drag: { id: event.pointerId, target, origin: event.clientX - event.clientY }
        }
      }}
      onpointermove={event => {
        onpointermove?.(event)
        if (disabled || event.defaultPrevented || gesture?.drag?.id !== event.pointerId) return
        const pixels = event.clientX - event.clientY - gesture.drag.origin
        value = setting(gesture.start + Math.trunc(pixels / sensitivity) * step, min, max, step)
      }}
      onpointerup={event => {
        if (gesture?.drag?.id === event.pointerId) finish(event)
        onpointerup?.(event)
      }}
      onpointercancel={event => {
        if (gesture?.drag?.id === event.pointerId) finish()
        onpointercancel?.(event)
      }}
      onlostpointercapture={event => {
        if (gesture?.drag?.id === event.pointerId) finish()
        onlostpointercapture?.(event)
      }}
      onkeydown={event => {
        onkeydown?.(event)
        if (disabled || event.defaultPrevented) return
        if (event.key === 'Escape' && gesture) {
          event.preventDefault()
          finish()
          return
        }
        const next = keys.get(event.key)
        if (next === undefined) return
        event.preventDefault()
        if (gesture?.drag) return
        gesture ??= { start: current }
        value = setting(next, min, max, step)
      }}
      onkeyup={event => {
        if (!gesture?.drag && keys.has(event.key)) finish(event)
        onkeyup?.(event)
      }}
      onblur={event => {
        finish(gesture?.drag ? undefined : event)
        onblur?.(event)
      }}
    >
      <svg data-part="rotor" width="44" height="44" aria-hidden="true">
        {#if Math.abs(fraction - 0.72) > 1e-12}
          <!-- Cover the baked MIX index inside the cap, keeping the pixel rim stationary. -->
          <rect x="22" y="10" width="18" height="12" fill="var(--cap)" />
          <path d={mark.path} fill="var(--tt-pink)" />
          <rect x={mark.x} y={mark.y} width="4" height="4" fill="currentColor" />
        {/if}
      </svg>
    </div>

    {#if typeof parts.value === 'function'}
      {@render parts.value(reading)}
    {:else if parts.value}
      <Value {...parts.value === true ? {} : parts.value} value={current} />
    {/if}
    {#if typeof parts.secondaryValue === 'function'}
      {@render parts.secondaryValue(reading)}
    {:else if typeof parts.secondaryValue === 'number'}
      <Value treatment="plain" value={parts.secondaryValue} />
    {:else if parts.secondaryValue}
      <Value treatment="plain" {...parts.secondaryValue} />
    {/if}
    {#if typeof parts.limits === 'function'}
      {@render parts.limits(reading)}
    {:else if parts.limits}
      <div data-part="limits">
        {@render detail(parts.limits, 'MIN', min)}
        {@render detail(parts.limits, 'MAX', max)}
      </div>
    {/if}
    {#if typeof parts.step === 'function'}
      {@render parts.step(reading)}
    {:else if parts.step}
      {@render detail(parts.step, 'STEP', step)}
    {/if}
    {#if typeof parts.delta === 'function'}
      {@render parts.delta(reading)}
    {:else if parts.delta}
      <Delta {...parts.delta} current={current} />
    {/if}
    {#if typeof parts.binding === 'function'}
      {@render parts.binding(reading)}
    {:else if parts.binding}
      <Binding {...parts.binding} />
    {/if}
  </div>
</Frame>

<style>
  .encoder {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
    --tt-label-tracking: 1px;
  }
  [data-part="limits"] { display: flex; gap: 12px; }
  [data-part="control"] {
    display: grid;
    place-items: center;
    width: 56px;
    height: 56px;
    touch-action: none;
    user-select: none;
    cursor: pointer;
    outline: none;
    --art: var(--idle);
    --cap: var(--tt-panel);
    color: var(--tt-pink);
  }
  [data-part="rotor"] { background: var(--art) no-repeat; pointer-events: none; }
  [aria-disabled="true"] { filter: opacity(44%); cursor: default; }
  [aria-disabled="false"]:hover:not(:focus-visible, .active) {
    background: var(--tt-panel);
    --art: var(--hover);
    color: var(--tt-paper);
  }
  [aria-disabled="false"]:focus-visible:not(.active) {
    outline: 1px solid var(--tt-pink);
    outline-offset: -1px;
  }
  [data-part="control"].active {
    --art: var(--pressed);
    --cap: var(--tt-ink);
    color: var(--tt-paper);
  }
  .active [data-part="rotor"] { position: relative; top: 2px; }
</style>
