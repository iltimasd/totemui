<script module lang="ts">
  import type { AxisRange, Point, Regions, RootProps } from '../types.js'

  type System = 'cartesian' | 'polar'
  type Display = 'grid' | 'coordinates' | 'both'
  type Quadrants = Partial<Record<'upperLeft' | 'upperRight' | 'lowerLeft' | 'lowerRight', string>>
  export type GridReading = Readonly<{
    display: Display
    system: System
    xRange: AxisRange
    yRange: AxisRange
    point?: Point
    previous?: Point
    trail?: readonly Point[]
    radius?: number
    angle?: number
    travel?: number
  }>
  export type GridOM = {
    axes?: boolean
    center?: boolean
    divisions?: boolean
    quadrants?: boolean | Quadrants
    point?: boolean
    previous?: boolean
    distance?: boolean | 'radius' | 'travel'
    trail?: boolean
    system?: boolean
  }
  export type GridProps = RootProps & Regions<GridReading> & {
    system?: System
    xRange?: AxisRange
    yRange?: AxisRange
    previous?: Point
    trail?: readonly Point[]
    om?: false | GridOM
  } & ({ display?: 'grid'; point?: Point } | { display: 'coordinates' | 'both'; point: Point })

  const bounds = { min: -16, max: 16 }
  function polar({ x, y }: Point) {
    return { radius: Math.hypot(x, y), angle: Math.atan2(y, x) * 180 / Math.PI }
  }

  function format(value: number) {
    const rounded = Number(value.toFixed(2))
    return (rounded < 0 ? '-' : '') + String(Math.abs(rounded)).padStart(2, '0')
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import { pixelPath, project } from '../internal/position.js'
  import Label from './Label.svelte'
  import Marker from './Marker.svelte'
  import Value from './Value.svelte'
  import divisions from '../assets/4bb13654e5eba0a1.svg'
  import outer from '../assets/2822b36fe99ad2de.svg'
  import middle from '../assets/698c22de18810cae.svg'
  import inner from '../assets/ef2b0b78f7dba300.svg'

  let {
    display = 'grid', system = 'cartesian', xRange = bounds, yRange = bounds,
    point, previous, trail, om = {}, ...rest
  }: GridProps = $props()

  const radial = $derived(system === 'polar')
  const reading: GridReading = $derived({
    system, display, xRange, yRange, point, previous, trail,
    ...point && polar(point),
    travel: point && previous ? Math.hypot(point.x - previous.x, point.y - previous.y) : undefined
  })
  const quadrants = $derived(om && om.quadrants)
  const names = $derived(typeof quadrants === 'object' ? quadrants : {})
  const distance = $derived(om && om.distance)
  const measurement = $derived(distance === 'radius' ? reading.radius : reading.travel)
  const samples = $derived(om && om.trail !== false
    ? trail ?? (om.trail && previous && point ? [previous, point] : [])
    : [])
  const description = $derived([
    system + ' grid',
    om && om.point && point && 'X ' + point.x + ', Y ' + point.y,
    om && om.previous && previous && 'previous X ' + previous.x + ', Y ' + previous.y,
    samples.length && samples.length + ' trail samples'
  ].filter(Boolean).join(', '))

  function position(p: Point) {
    return project(p, xRange, yRange)
  }

  // Two pixels on, two off. Leave room for the previous-position outline.
  const travel = $derived.by(() => {
    if (display === 'coordinates' || samples.length < 2) return ''
    const pixels = samples.map(position)
    if (trail) return pixelPath(pixels, step => step % 4 < 2)
    const [a, b] = pixels
    const length = Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y))
    return pixelPath(pixels, step => step >= 8 && step < length - 2 && step % 4 < 2)
  })
</script>

{#snippet mark(p: Point, part: 'point' | 'previous')}
  {@const pos = position(p)}
  <div class="mark" data-part={part} style:left="{pos.x}px" style:top="{pos.y}px">
    <Marker shape={part === 'point' ? 'square' : 'outline'} />
  </div>
{/snippet}

{#snippet pair(p: Point, prior = false)}
  {@const values = radial ? polar(p) : null}
  <div class="pair" data-part={prior ? 'previous-coordinates' : 'coordinates'}>
    {#if prior}<Label tone="muted" text="PREV" />{/if}
    <div class="axis">
      <Label tone="muted" text={radial ? 'R' : 'X'} />
      <Value treatment="plain" value={format(values?.radius ?? p.x)} />
    </div>
    <div class="axis">
      <Label tone="muted" text={radial ? 'A' : 'Y'} />
      <Value treatment="plain" value={format(values?.angle ?? p.y)} om={radial && { unit: '°' }} />
    </div>
  </div>
{/snippet}

<Frame {...rest} family="Grid" {reading}>
  <div class="grid" data-display={display} data-system={system}>
    {#if display !== 'coordinates'}
      <div data-part="plot" role="img" aria-label={description}>
        {#if !radial}<div data-part="perimeter"></div>{/if}
        {#if om && om.divisions !== false}
          <div data-part="divisions">
            {#if radial}
              <img alt="" src={outer} style="inset: 7px" />
              <img alt="" src={middle} style="inset: 26px" />
              <img alt="" src={inner} style="inset: 45px" />
            {:else}
              <img alt="" src={divisions} style="inset: 4px" />
            {/if}
          </div>
        {/if}
        {#if om && om.axes !== false}<div data-part="axes"></div>{/if}
        {#if om && om.center !== false}
          <div data-part="center" class="mark"><Marker shape="plus" /></div>
        {/if}
        {#if quadrants}
          <div data-part="quadrants">
            <Label tone="pink" text={names.upperLeft ?? '02'} />
            <Label tone="blue" text={names.upperRight ?? '01'} />
            <Label tone="red" text={names.lowerLeft ?? '03'} />
            <Label tone="green" text={names.lowerRight ?? '04'} />
          </div>
        {/if}
        {#if travel}
          <svg data-part="trail" width="128" height="128" aria-hidden="true">
            <path fill="var(--tt-green)" d={travel} />
          </svg>
        {/if}
        {#if om && om.previous && previous}{@render mark(previous, 'previous')}{/if}
        {#if om && om.point && point}{@render mark(point, 'point')}{/if}
      </div>
    {/if}
    {#if display !== 'grid' && point}
      <div class="readings">
        {#if display === 'both' && om && om.system}
          <div data-part="system"><Label tone={radial ? 'green' : 'blue'} text={system.toUpperCase()} /></div>
        {/if}
        {@render pair(point)}
        {#if om && om.previous && previous}{@render pair(previous, true)}{/if}
        {#if distance && measurement !== undefined}
          <div data-part="distance">
            <Label text={distance === 'radius' ? 'RADIUS' : 'MOVED'} tone="muted" />
            <Value treatment="plain" value={format(measurement)} />
          </div>
        {/if}
      </div>
    {/if}
  </div>
</Frame>

<style>
  .grid { display: flex; align-items: flex-start; gap: 20px; --tt-label-tracking: 1px; }
  [data-part="plot"] { position: relative; width: 128px; height: 128px; overflow: hidden; }
  [data-part="perimeter"] { position: absolute; inset: 0; border: 1px solid var(--tt-line); }
  img, svg { position: absolute; inset: 0; }
  [data-part="axes"]::before, [data-part="axes"]::after {
    content: '';
    position: absolute;
    background: var(--tt-muted);
  }
  [data-part="axes"]::before { inset: 64px 0 auto; height: 1px; }
  [data-part="axes"]::after { inset: 0 auto 0 64px; width: 1px; }
  .mark { display: flex; position: absolute; top: 64px; left: 64px; transform: translate(-50%, -50%); }
  [data-part="quadrants"] {
    position: absolute;
    inset: 4px 5px;
    display: grid;
    grid-template-columns: auto auto;
    place-content: space-between;
  }
  .readings { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; position: relative; }
  [data-display="both"] .readings { padding-top: 39px; }
  [data-part="system"] { position: absolute; top: 8px; left: 0; display: flex; }
  .pair, .axis, [data-part="distance"] { display: flex; align-items: center; gap: 4px; }
  .pair { gap: 12px; }
  .axis { gap: 2px; }
</style>
