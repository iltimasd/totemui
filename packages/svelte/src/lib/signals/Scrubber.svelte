<script module lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements'
  import type { Edit, Interval, Owned, Part, Regions, RootProps, Tone } from '../types.js'
  import type { LabelProps } from '../readouts/Label.svelte'
  import type { TimeProps } from '../readouts/Time.svelte'
  import type { ScaleProps } from '../readouts/Scale.svelte'
  import type { MarkerShape } from '../readouts/Marker.svelte'
  import type { BindingProps } from '../readouts/Binding.svelte'

  export type ScrubberMarker = Readonly<{ time: number; shape: MarkerShape; tone?: Tone }>
  export type ScrubberReading = Readonly<{
    label: string
    value: number
    duration: number
    step: number
    fraction: number
    active: boolean
    disabled: boolean
  }>
  export type ScrubberOM = {
    label?: Part<ScrubberReading, Owned<LabelProps, 'text'>>
    timecode?: Part<ScrubberReading, Owned<TimeProps, 'format' | 'value'>>
    markers?: Part<ScrubberReading, readonly ScrubberMarker[]>
    bufferedRange?: Part<ScrubberReading, Interval>
    scale?: Part<ScrubberReading, Owned<ScaleProps, 'min' | 'max' | 'orientation'>>
    binding?: Part<ScrubberReading, BindingProps>
  }
  type Native = Omit<HTMLInputAttributes, keyof RootProps | 'type' | 'children' | 'value' |
    'defaultValue' | 'min' | 'max' | 'step' | 'disabled' | 'orientation'>
  export type ScrubberProps = Native & RootProps & Regions<ScrubberReading> & {
    label: string
    value: number
    duration: number
    step?: number
    disabled?: boolean
    om?: false | ScrubberOM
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
  import Time from '../readouts/Time.svelte'
  import Marker from '../readouts/Marker.svelte'
  import Playhead from '../readouts/Playhead.svelte'
  import Binding from '../readouts/Binding.svelte'
  import { timePixel } from '../internal/timeline.js'
  import ends from '../assets/b882325903a0bc38.svg'
  import brightEnds from '../assets/96eb83fc12487985.svg'

  let {
    label, value = $bindable(), duration, step = 1,
    disabled = false, om, oncommit, class: className, style, above, below, leading, trailing,
    onpointerdown, onpointerup, onpointercancel, onkeydown, onkeyup, onblur, ...native
  }: ScrubberProps = $props()

  type Gesture = { start: number; pointer?: number; cancelled?: boolean }
  let gesture = $state.raw<Gesture>()
  const active = $derived(!!gesture && !gesture.cancelled && !disabled)
  const current = $derived(setting(value, 0, duration, step))
  const initial = untrack(() => current)
  const reading: ScrubberReading = $derived({
    label, value: current, duration, step, fraction: current / duration, active, disabled
  })
  const parts = $derived(om || {})
  const buffer = $derived(typeof parts.bufferedRange === 'object' ? parts.bufferedRange : undefined)

  function pixel(time: number) {
    return timePixel(time, [0, duration], 181)
  }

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

<Frame class={className} {style} {above} {below} {leading} {trailing} family="Scrubber" {reading}>
  <div class="scrubber">
    {#if typeof parts.label === 'function'}
      {@render parts.label(reading)}
    {:else if parts.label}
      <Label {...parts.label === true ? {} : parts.label} text={label} />
    {/if}
    {#if typeof parts.timecode === 'function'}
      {@render parts.timecode(reading)}
    {:else if parts.timecode}
      <Time {...parts.timecode === true ? {} : parts.timecode} format="elapsed" value={current} />
    {/if}
    <div class="group">
      <div data-part="control" class:active style:--offset="{pixel(current)}px">
        <input
          {...native} type="range" min={0} max={duration} {step} {disabled}
          aria-label={native['aria-label'] ?? label}
          aria-valuetext={native['aria-valuetext'] ?? `${current} of ${duration} seconds`}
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
        <div class="lane" aria-hidden="true">
          <span data-part="rail" style:--ends={`url("${ends}")`} style:--bright-ends={`url("${brightEnds}")`}></span>
          {#if typeof parts.bufferedRange === 'function'}
            {@render parts.bufferedRange(reading)}
          {:else if buffer}
            <span data-part="buffer" style:left="{pixel(buffer[0])}px"
              style:width="{pixel(buffer[1]) - pixel(buffer[0]) + 1}px"></span>
          {/if}
          {#if typeof parts.markers === 'function'}
            {@render parts.markers(reading)}
          {:else if parts.markers}
            {#each parts.markers as marker}
              {#if marker.time >= 0 && marker.time <= duration}
                <span data-part="marker" style:left="{pixel(marker.time)}px">
                  <Marker shape={marker.shape} tone={marker.tone} />
                </span>
              {/if}
            {/each}
          {/if}
          <div data-part="handle">
            <Playhead treatment="overlay" om={false} />
          </div>
        </div>
      </div>
      {#if typeof parts.scale === 'function'}
        {@render parts.scale(reading)}
      {:else if parts.scale}
        <Scale format={v => v === duration ? v + 's' : String(v)}
          {...parts.scale === true ? {} : parts.scale} min={0} max={duration} orientation="horizontal" />
      {/if}
    </div>
    {#if buffer}
      <Value value={buffer[1]} treatment="accent" om={{ prefix: 'BUF', unit: 's' }} />
    {/if}
    {#if typeof parts.binding === 'function'}
      {@render parts.binding(reading)}
    {:else if parts.binding}
      <Binding {...parts.binding} />
    {/if}
  </div>
</Frame>

<style>
  .scrubber, .group { display: flex; align-items: flex-start; width: 181px; }
  .scrubber { flex-wrap: wrap; gap: 6px 12px; --tt-label-tracking: 1px; }
  .group { flex-direction: column; gap: 2px; }
  [data-part="control"] {
    position: relative;
    width: 181px;
    height: 20px;
    color: var(--tt-muted);
  }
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
  input:disabled { cursor: default; }
  .lane {
    position: absolute;
    inset: 0;
    pointer-events: none;
    overflow: hidden;
  }
  [data-part="rail"], [data-part="buffer"] {
    position: absolute;
    background: linear-gradient(currentColor, currentColor) center / 100% 1px no-repeat;
  }
  [data-part="rail"] {
    inset: 8px 0 7px;
    background-image: var(--ends), linear-gradient(currentColor, currentColor);
    background-size: auto, 100% 1px;
  }
  [data-part="control"]:not(.active) input:enabled:hover:not(:focus-visible) + .lane [data-part="rail"] {
    background-image: var(--bright-ends), linear-gradient(currentColor, currentColor);
  }
  [data-part="buffer"] {
    box-sizing: border-box;
    top: 14px;
    height: 3px;
    color: var(--tt-blue);
    border-right: 1px solid;
  }
  [data-part="marker"] {
    position: absolute;
    top: 5px;
    height: 10px;
    width: 0;
    display: grid;
    place-content: center;
  }
  [data-part="handle"] {
    --tt-playhead-height: 20px;
    position: absolute;
    display: flex;
    left: calc(var(--offset) - 24px);
    top: 0;
  }
  input:disabled + .lane { opacity: .44; }
  input:enabled:focus-visible + .lane { box-shadow: inset 0 0 0 1px var(--tt-blue); }
  :where(input:enabled:hover:not(:focus-visible)) + .lane {
    background: var(--tt-panel);
    color: var(--tt-paper);
  }
  :where(input:enabled:hover:not(:focus-visible)) + .lane::after, .active .lane::after {
    content: '';
    position: absolute;
    top: 0;
    left: calc(var(--offset) - 3px);
    width: 7px;
    height: 3px;
    background: var(--tt-paper);
  }
  .active input:enabled + .lane {
    color: var(--tt-muted);
    background: transparent;
    box-shadow: none;
  }
  .active input:enabled + .lane::after {
    left: calc(var(--offset) - 4px);
    width: 9px;
    height: 20px;
    background: linear-gradient(var(--tt-blue), var(--tt-blue)) top / 100% 3px no-repeat,
      linear-gradient(var(--tt-blue), var(--tt-blue)) center / 1px 100% no-repeat;
  }
</style>
