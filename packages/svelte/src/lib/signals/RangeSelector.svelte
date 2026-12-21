<script module lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import type { Edit, Interval, Owned, Part, Regions, RootProps } from '../types.js'
  import type { LabelProps } from '../readouts/Label.svelte'
  import type { ValueProps } from '../readouts/Value.svelte'
  import type { ScaleProps } from '../readouts/Scale.svelte'
  import type { SparklineProps } from '../readouts/Sparkline.svelte'
  import type { BindingProps } from '../readouts/Binding.svelte'
  import { durationText } from '../internal/timeline.js'

  export type RangeSelectorReading = Readonly<{
    label: string
    value: Interval
    min: number
    max: number
    step: number
    minSpan: number
    span: number
    active: boolean
    disabled: boolean
  }>
  type Caption = Owned<ValueProps, 'value'>
  export type RangeSelectorOM = {
    label?: Part<RangeSelectorReading, Owned<LabelProps, 'text'>>
    endpoints?: Part<RangeSelectorReading, { start?: Caption; end?: Caption }>
    span?: Part<RangeSelectorReading, Caption>
    scale?: Part<RangeSelectorReading, Owned<ScaleProps, 'min' | 'max' | 'orientation'>>
    distribution?: Part<RangeSelectorReading, SparklineProps>
    binding?: Part<RangeSelectorReading, BindingProps>
  }
  type Native = Omit<HTMLAttributes<HTMLDivElement>, keyof RootProps | 'children' | 'role'>
  export type RangeSelectorProps = Native & RootProps & Regions<RangeSelectorReading> & {
    label: string
    value: Interval
    min?: number
    max?: number
    step?: number
    minSpan?: number
    disabled?: boolean
    om?: false | RangeSelectorOM
    oncommit?: (value: Interval, edit: Edit) => void
  }

  const keys = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'])
  function timestamp(value: string | number) {
    return (Number(value) < 0 ? '-' : '') + durationText(Number(value))
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import { setting } from '../internal/range.js'
  import { timePixel } from '../internal/timeline.js'
  import Label from '../readouts/Label.svelte'
  import Value from '../readouts/Value.svelte'
  import Scale from '../readouts/Scale.svelte'
  import Sparkline from '../readouts/Sparkline.svelte'
  import Binding from '../readouts/Binding.svelte'

  let {
    label, value = $bindable(), min = 0, max = 100, step = 1, minSpan = 0,
    disabled = false, om, oncommit, class: className, style, above, below, leading, trailing,
    ...native
  }: RangeSelectorProps = $props()

  type Thumb = 0 | 1
  type Gesture = { initial: Interval; thumb: Thumb; pointer?: number; coincident?: boolean }
  let gesture = $state.raw<Gesture>()
  const inputs = $state<HTMLInputElement[]>([])
  const gap = $derived.by(() => {
    if (!(minSpan >= 0 && minSpan <= max - min)) throw new RangeError('Expected 0 ≤ minSpan ≤ max - min')
    return Math.ceil(Number((minSpan / step).toPrecision(15))) * step
  })
  const snap = (n: number) => setting(n, min, max, step)
  const start = $derived(Math.min(snap(value[0]), snap(max - gap)))
  const end = $derived(Math.max(snap(value[1]), snap(start + gap)))
  const current: Interval = $derived([start, end])
  const span = $derived(Number((end - start).toPrecision(15)))
  const active = $derived(!!gesture && !disabled)
  const reading: RangeSelectorReading = $derived({
    label, value: current, min, max, step, minSpan, span, active, disabled
  })
  const parts = $derived(om || {})
  const endpoints = $derived(typeof parts.endpoints === 'object' ? parts.endpoints : {})
  const pixel = (n: number) => timePixel(n, [min, max], 181)

  function change(thumb: Thumb, next: number) {
    if (disabled) return
    value = thumb === 0 ? [Math.min(snap(next), snap(end - gap)), end]
      : [start, Math.max(snap(next), snap(start + gap))]
  }

  function finish(originalEvent: Event, cancel = false) {
    const edit = gesture
    gesture = undefined
    if (!edit) return
    if (cancel || disabled) value = edit.initial
    else if (start !== edit.initial[0] || end !== edit.initial[1]) {
      oncommit?.(current, { originalEvent, source: edit.pointer === undefined ? 'keyboard' : 'pointer' })
    }
  }

  function position(event: PointerEvent) {
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
    return min + ((event.clientX - rect.left) * 181 / rect.width - 0.5) / 180 * (max - min)
  }

  function press(event: PointerEvent) {
    if (disabled || event.button !== 0 || gesture) return
    event.preventDefault()
    const next = position(event)
    const thumb = next <= (start + end) / 2 ? 0 : 1
    inputs[thumb].focus({ preventScroll: true })
    inputs[thumb].setPointerCapture(event.pointerId)
    gesture = { initial: current, thumb, pointer: event.pointerId, coincident: start === end && snap(next) === start }
    change(thumb, next)
  }

  function drag(event: PointerEvent) {
    if (gesture?.pointer !== event.pointerId) return
    const next = position(event)
    // When both handles coincide, the first movement chooses the handle.
    if (gesture.coincident) {
      if (snap(next) === start) return
      const thumb = next < start ? 0 : 1
      gesture = { ...gesture, thumb, coincident: false }
      inputs[thumb].focus({ preventScroll: true })
    }
    change(gesture.thumb, next)
  }

  $effect(() => {
    if (disabled && gesture) {
      value = gesture.initial
      gesture = undefined
    }
  })
</script>

<Frame class={className} {style} {above} {below} {leading} {trailing} family="RangeSelector" {reading}>
  <div class="range" {...native} role="group" aria-label={native['aria-label'] ?? label}>
    {#if typeof parts.label === 'function'}
      {@render parts.label(reading)}
    {:else if parts.label}
      <Label {...parts.label === true ? {} : parts.label} text={label} />
    {/if}
    {#if typeof parts.span === 'function'}
      {@render parts.span(reading)}
    {:else if parts.span}
      <Value om={{ prefix: 'SPAN', unit: 's' }} {...parts.span === true ? {} : parts.span} value={span} />
    {/if}
    <div class="track">
      <div data-part="control" class:active class:disabled
        style:--start="{pixel(start)}px" style:--end="{pixel(end)}px">
        {#each [0, 1] as index}
          {@const thumb = index as Thumb}
          <input type="range" bind:this={inputs[thumb]} {disabled} {step}
            min={thumb === 0 ? min : snap(start + gap)}
            max={thumb === 0 ? snap(end - gap) : max}
            aria-label="{native['aria-label'] ?? label} {thumb === 0 ? 'start' : 'end'}"
            bind:value={() => current[thumb], next => change(thumb, next)}
            onpointerdown={press}
            onpointermove={drag}
            onpointerup={event => {
              if (gesture?.pointer === event.pointerId) finish(event)
            }}
            onlostpointercapture={event => {
              if (gesture?.pointer === event.pointerId) finish(event, true)
            }}
            onpointercancel={event => {
              if (gesture?.pointer === event.pointerId) finish(event, true)
            }}
            onkeydown={event => {
              if (event.key === 'Escape') finish(event, true)
              else if (keys.has(event.key)) {
                if (gesture?.pointer !== undefined) event.preventDefault()
                else gesture ??= { initial: current, thumb }
              }
            }}
            onkeyup={event => {
              if (keys.has(event.key) && gesture?.pointer === undefined) finish(event)
            }}
            onblur={event => {
              if (gesture?.thumb === thumb) finish(event)
            }}
          />
        {/each}
        <span data-part="rail"></span>
        <span data-part="interval"></span>
        <span data-part="start"></span>
        <span data-part="end"></span>
      </div>
      {#if typeof parts.scale === 'function'}
        {@render parts.scale(reading)}
      {:else if parts.scale}
        <Scale {...parts.scale === true ? {} : parts.scale} {min} {max} orientation="horizontal" />
      {/if}
    </div>
    {#if typeof parts.endpoints === 'function'}
      {@render parts.endpoints(reading)}
    {:else if parts.endpoints}
      <Value treatment="plain" format={timestamp} om={{ prefix: 'IN' }} {...endpoints.start} value={start} />
      <Value treatment="plain" format={timestamp} om={{ prefix: 'OUT' }} {...endpoints.end} value={end} />
    {/if}
    {#if typeof parts.distribution === 'function'}
      {@render parts.distribution(reading)}
    {:else if parts.distribution}
      <Sparkline plot="bars" {...parts.distribution} om={parts.distribution.om === false ? false : {
        ...parts.distribution.om, latest: parts.distribution.om?.latest ?? false
      }} />
    {/if}
    {#if typeof parts.binding === 'function'}
      {@render parts.binding(reading)}
    {:else if parts.binding}
      <Binding {...parts.binding} />
    {/if}
  </div>
</Frame>

<style>
  .range { display: flex; flex-wrap: wrap; align-items: flex-start; width: 181px; gap: 6px 12px; --tt-label-tracking: 1px; }
  .track { display: flex; flex-direction: column; gap: 2px; }
  [data-part="control"] {
    position: relative;
    overflow: hidden;
    width: 181px;
    height: 20px;
    color: var(--tt-muted);
    --bracket: var(--tt-pink);
    --interval: var(--tt-blue);
    --top: 4px;
    --width: 5px;
    --stroke: 1px;
    --offset: 0px;
  }
  input {
    position: absolute;
    inset: 0;
    margin: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    touch-action: none;
    direction: ltr;
    cursor: pointer;
  }
  input:disabled { cursor: default; }
  span { position: absolute; pointer-events: none; }
  [data-part="rail"] {
    inset: 8px 0 7px;
    border-inline: 1px solid;
    background: linear-gradient(currentColor, currentColor) center / 100% 1px no-repeat;
  }
  [data-part="interval"] {
    top: 10px;
    height: 1px;
    left: var(--start);
    width: calc(var(--end) - var(--start) + 1px);
    background: var(--interval);
  }
  [data-part="start"], [data-part="end"] {
    top: var(--top);
    bottom: calc(var(--top) - 1px);
    box-sizing: border-box;
    width: var(--width);
    color: var(--bracket);
    border-block: 1px solid;
  }
  [data-part="start"] { left: calc(var(--start) - var(--offset)); border-left: var(--stroke) solid; }
  [data-part="end"] { right: calc(180px - var(--end) - var(--offset)); border-right: var(--stroke) solid; }
  [data-part="control"].disabled { opacity: .44; }
  [data-part="control"]:not(.disabled, .active):has(:focus-visible) {
    box-shadow: inset 0 0 0 1px var(--tt-pink);
  }
  [data-part="control"]:hover:not(.disabled, .active, :has(:focus-visible)) {
    color: var(--tt-paper);
    background: var(--tt-panel);
    --bracket: var(--tt-paper);
    --top: 3px;
    --width: 7px;
  }
  [data-part="control"].active {
    --bracket: var(--tt-paper);
    --interval: var(--tt-paper);
    --top: 6px;
    --width: 6px;
    --stroke: 3px;
    --offset: 1px;
  }
</style>
