<script module lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import type { AxisRange, Edit, Owned, Part, Point, Regions, RootProps } from '../types.js'
  import type { BindingProps } from '../readouts/Binding.svelte'
  import type { GridProps } from '../readouts/Grid.svelte'
  import type { LabelProps } from '../readouts/Label.svelte'
  import type { MovementTrailProps } from '../readouts/MovementTrail.svelte'

  export type XYPadReading = Readonly<{
    label: string
    value: Point
    xRange: AxisRange
    yRange: AxisRange
    xLabel: string
    yLabel: string
    active: boolean
    disabled: boolean
  }>
  type AxisLabel = Owned<LabelProps, 'text'>
  type Plot = Owned<GridProps, 'display' | 'xRange' | 'yRange' | 'point'>
  export type XYPadOM = {
    axisLabels?: Part<XYPadReading, { x?: AxisLabel; y?: AxisLabel }>
    grid?: Part<XYPadReading, Plot>
    coordinates?: Part<XYPadReading, Plot>
    trail?: Part<XYPadReading, Owned<MovementTrailProps, 'xRange' | 'yRange'>>
    binding?: Part<XYPadReading, BindingProps>
  }
  type Native = Omit<HTMLAttributes<HTMLDivElement>, keyof RootProps | 'children' | 'role'>
  export type XYPadProps = Native & RootProps & Regions<XYPadReading> & {
    label: string
    value: Point
    xRange?: AxisRange
    yRange?: AxisRange
    xLabel?: string
    yLabel?: string
    disabled?: boolean
    om?: false | XYPadOM
    oncommit?: (value: Point, edit: Edit) => void
  }

  const axes = ['x', 'y'] as const
  const keys = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'])
  function same(a: Point | undefined, b: Point) {
    return a?.x === b.x && a.y === b.y
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import { padRange, plotSize, project, unproject } from '../internal/position.js'
  import { setting } from '../internal/range.js'
  import Binding from '../readouts/Binding.svelte'
  import Grid from '../readouts/Grid.svelte'
  import Label from '../readouts/Label.svelte'
  import MovementTrail from '../readouts/MovementTrail.svelte'
  import grip from '../assets/03a654659adc956d.svg'

  let {
    label, value = $bindable(), xRange = padRange, yRange = padRange, xLabel = 'X', yLabel = 'Y',
    disabled = false, om, oncommit, class: className, style, above, below, leading, trailing,
    ...native
  }: XYPadProps = $props()

  type Gesture = { initial: Point; pointer?: number }
  let gesture = $state.raw<Gesture>()
  const active = $derived(!!gesture && !disabled)
  const current: Point = $derived({
    x: setting(value.x, xRange.min, xRange.max, xRange.step ?? 1),
    y: setting(value.y, yRange.min, yRange.max, yRange.step ?? 1)
  })
  const pixel = $derived(project(current, xRange, yRange))
  const reading: XYPadReading = $derived({
    label, value: current, xRange, yRange, xLabel, yLabel, active, disabled
  })
  const parts = $derived(om || {})
  const labels = $derived(typeof parts.axisLabels === 'object' ? parts.axisLabels : {})
  const name = $derived(native['aria-label'] ?? label)

  function finish(originalEvent: Event, cancel = false) {
    const edit = gesture
    gesture = undefined
    if (!edit) return
    if (cancel || disabled) value = edit.initial
    else if (!same(edit.initial, current)) {
      oncommit?.(current, { originalEvent, source: edit.pointer === undefined ? 'keyboard' : 'pointer' })
    }
  }

  function press(event: PointerEvent) {
    if (disabled || event.button !== 0 || gesture) return
    event.preventDefault()
    const input = event.currentTarget as HTMLInputElement
    input.focus({ preventScroll: true })
    input.setPointerCapture(event.pointerId)
    gesture = { initial: current, pointer: event.pointerId }
    drag(event)
  }

  function drag(event: PointerEvent) {
    if (disabled || gesture?.pointer !== event.pointerId) return
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
    value = unproject({
      x: (event.clientX - rect.left) * plotSize / rect.width,
      y: (event.clientY - rect.top) * plotSize / rect.height
    }, xRange, yRange)
  }

  function cancelPointer(event: PointerEvent) {
    if (gesture?.pointer === event.pointerId) finish(event, true)
  }

  $effect(() => {
    if (disabled && gesture) {
      value = gesture.initial
      gesture = undefined
    }
  })
</script>

<Frame class={className} {style} {above} {below} {leading} {trailing} family="XYPad" {reading}>
  <div class="pad" {...native} role="group" aria-label={name}>
    {#if typeof parts.axisLabels === 'function'}
      {@render parts.axisLabels(reading)}
    {:else if parts.axisLabels}
      <div data-part="axisLabels">
        <Label tone="blue" {...labels.x} text={xLabel} />
        <Label tone="pink" {...labels.y} text={yLabel} />
      </div>
    {/if}
    <div data-part="control" class:active class:disabled>
      {#if typeof parts.grid === 'function'}
        {@render parts.grid(reading)}
      {:else if parts.grid}
        <Grid {...parts.grid === true ? {} : parts.grid} display="grid" {xRange} {yRange} point={current} />
      {/if}
      {#if typeof parts.trail === 'function'}
        {@render parts.trail(reading)}
      {:else if parts.trail}
        {@const history = parts.trail.points}
        <div data-part="trail">
          <MovementTrail {...parts.trail} {xRange} {yRange}
            points={same(history.at(-1), current) ? history : [...history, current]}
            om={parts.trail.om === false ? false : { points: false, ...parts.trail.om }} />
        </div>
      {/if}
      <span data-part="boundary"></span>
      <span data-part="point" style:left="{pixel.x}px" style:top="{pixel.y}px">
        <img src={grip} alt="" />
      </span>
      {#each axes as axis}
        {@const range = axis === 'x' ? xRange : yRange}
        <input type="range" {disabled} min={range.min} max={range.max} step={range.step ?? 1}
          aria-label="{name} {axis === 'x' ? xLabel : yLabel}"
          aria-orientation={axis === 'x' ? 'horizontal' : 'vertical'}
          bind:value={() => current[axis], next => {
            if (!disabled && gesture?.pointer === undefined) value = { ...current, [axis]: next }
          }}
          onpointerdown={press}
          onpointermove={drag}
          onpointerup={event => {
            if (gesture?.pointer === event.pointerId) finish(event)
          }}
          onlostpointercapture={cancelPointer}
          onpointercancel={cancelPointer}
          onkeydown={event => {
            if (event.key === 'Escape') finish(event, true)
            else if (keys.has(event.key)) {
              if (gesture?.pointer !== undefined) event.preventDefault()
              else gesture ??= { initial: current }
            }
          }}
          onkeyup={event => {
            if (keys.has(event.key) && gesture?.pointer === undefined) finish(event)
          }}
          onblur={event => finish(event)}
        />
      {/each}
    </div>
    {#if typeof parts.coordinates === 'function'}
      {@render parts.coordinates(reading)}
    {:else if parts.coordinates}
      <Grid {...parts.coordinates === true ? {} : parts.coordinates}
        display="coordinates" {xRange} {yRange} point={current} />
    {/if}
    {#if typeof parts.binding === 'function'}
      {@render parts.binding(reading)}
    {:else if parts.binding}
      <Binding {...parts.binding} />
    {/if}
  </div>
</Frame>

<style>
  .pad { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; }
  [data-part="axisLabels"] { display: flex; gap: 16px; --tt-label-tracking: 1px; }
  [data-part="control"] {
    position: relative;
    width: 128px;
    height: 128px;
    overflow: hidden;
    --boundary: var(--tt-line);
    background:
      linear-gradient(var(--tt-line), var(--tt-line)) 1px 64px / 126px 1px no-repeat,
      linear-gradient(var(--tt-line), var(--tt-line)) 64px 1px / 1px 126px no-repeat;
  }
  [data-part="trail"], [data-part="boundary"], input { position: absolute; inset: 0; }
  [data-part="boundary"] { border: 1px solid var(--boundary); }
  [data-part="point"] {
    position: absolute;
    width: 4px;
    height: 4px;
    margin: -2px;
    background: var(--tt-paper);
  }
  img { display: none; position: absolute; inset: -4px; }
  input {
    margin: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
    touch-action: none;
    direction: ltr;
    cursor: pointer;
  }
  input:disabled { cursor: default; }
  .disabled { filter: opacity(44%); }
  [data-part="control"]:not(.disabled, .active):has(:focus-visible) { --boundary: var(--tt-blue); }
  [data-part="control"]:hover:not(.disabled, .active, :has(:focus-visible)) {
    --boundary: var(--tt-muted);
    background-color: var(--tt-panel);
  }
  .active img, [data-part="control"]:hover:not(.disabled, :has(:focus-visible)) img { display: block; }
  .active [data-part="point"] { box-shadow: 0 0 0 2px var(--tt-blue); }
</style>
