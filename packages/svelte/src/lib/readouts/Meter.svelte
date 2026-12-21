<script module lang="ts">
  import type { Orientation, Owned, Part, Regions, RootProps } from '../types.js'
  import type { ScaleProps } from './Scale.svelte'

  export type MeterReading = Readonly<{
    min: number
    max: number
    value: number
    fraction: number
    orientation: Orientation
    fill: 'continuous' | 'segmented'
  }>
  export type MeterOM = {
    peak?: number | false
    threshold?: number | false
    scale?: Part<MeterReading, Owned<ScaleProps, 'min' | 'max' | 'orientation'>>
  }
  export type MeterProps = RootProps & Regions<MeterReading> & {
    value: number
    min?: number
    max?: number
    orientation?: Orientation
    fill?: MeterReading['fill']
    om?: false | MeterOM
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import Marker from './Marker.svelte'
  import Scale from './Scale.svelte'
  import horizontalSegments from '../assets/f38c6027c913cc25.svg'
  import verticalSegments from '../assets/4fdff9efa93cf8e1.svg'

  let {
    id, value, min = 0, max = 100, orientation = 'horizontal', fill = 'continuous', om,
    'aria-label': label, 'aria-labelledby': labelledby, 'aria-describedby': describedby, ...rest
  }: MeterProps = $props()

  function fractionOf(n: number) {
    return Math.max(0, Math.min(1, (n - min) / (max - min)))
  }

  const vertical = $derived(orientation === 'vertical')
  const fraction = $derived(fractionOf(value))
  const reading: MeterReading = $derived({ min, max, value, fraction, orientation, fill })
  const peak = $derived(om && om.peak)
  const threshold = $derived(om && om.threshold)
  const scale = $derived(om === false ? false : om?.scale ?? true)
  const segments = $derived(vertical ? verticalSegments : horizontalSegments)
</script>

<Frame {...rest} family="Meter" {reading}>
  <div class="meter" class:vertical>
    <meter {id} {min} {max} {value} high={typeof threshold === 'number' ? threshold : undefined}
      aria-label={label ?? (labelledby ? undefined : 'Level')}
      aria-labelledby={labelledby} aria-describedby={describedby}>{value}</meter>
    {#if typeof peak === 'number'}
      <div class="gutter" aria-hidden="true">
        <div data-part="peak" style:--pos="{Math.round(180 * fractionOf(peak))}px">
          <Marker shape="peak" />
        </div>
      </div>
    {/if}
    <span class="rail" aria-hidden="true">
      <span data-part="track" style:mask-image={fill === 'segmented' ? `url("${segments}")` : 'none'}>
        <span data-part="level" style:--length="{Math.round(181 * fraction)}px"></span>
      </span>
      {#if typeof threshold === 'number'}
        <span data-part="threshold" style:--pos="{Math.round(180 * fractionOf(threshold))}px"></span>
      {/if}
    </span>
    {#if typeof scale === 'function'}
      {@render scale(reading)}
    {:else if scale}
      {@const config = scale === true ? {} : scale}
      <Scale {...config} {min} {max} {orientation}
        om={config.om === false ? false : { labels: false, ...config.om }} />
    {/if}
  </div>
</Frame>

<style>
  .meter { display: flex; flex-direction: column; align-items: center; gap: 2px; }
  .vertical { flex-direction: row; }
  meter { position: absolute; width: 1px; height: 1px; clip-path: inset(50%); }
  .rail, .gutter { position: relative; width: 181px; height: 10px; }
  .vertical .rail, .vertical .gutter { width: 10px; height: 181px; }
  .gutter { height: 6px; }
  .vertical .gutter { width: 6px; }
  [data-part="peak"] {
    position: absolute;
    display: flex;
    left: clamp(0px, var(--pos) - 5px, 171px);
    transform: rotate(180deg);
  }
  .vertical [data-part="peak"] {
    left: -2px;
    top: clamp(2px, 177px - var(--pos), 173px);
    transform: rotate(90deg);
  }
  /* Only the alpha of the exported segments is fixed. Clip the full checker to the live reading. */
  [data-part="track"] { position: absolute; inset: 0; background: var(--tt-line); }
  [data-part="level"] {
    position: absolute;
    inset: 0;
    background: repeating-conic-gradient(transparent 0 25%, var(--tt-blue) 25% 50%) 0 0 / 2px 2px;
    clip-path: inset(0 calc(181px - var(--length)) 0 0);
  }
  .vertical [data-part="level"] { clip-path: inset(calc(181px - var(--length)) 0 0); }
  [data-part="threshold"] {
    position: absolute;
    background: var(--tt-red);
    left: min(179px, var(--pos));
    width: 2px;
    height: 10px;
  }
  .vertical [data-part="threshold"] {
    left: 0;
    bottom: min(179px, var(--pos));
    width: 10px;
    height: 2px;
  }
</style>
