<script module lang="ts">
  import type { AxisRange, Owned, Part, Point, Regions, RootProps } from '../types.js'
  import type { GridProps } from './Grid.svelte'
  import type { MarkerProps } from './Marker.svelte'

  export type MovementTrailReading = Readonly<{
    points: readonly Point[]
    path: 'fading' | 'solid'
    xRange: AxisRange
    yRange: AxisRange
    previous: Point | undefined
    latest: Point | undefined
  }>
  type Backdrop = Owned<GridProps, 'display' | 'point' | 'previous' | 'trail' | 'xRange' | 'yRange'>
  export type MovementTrailOM = {
    grid?: Part<MovementTrailReading, Backdrop>
    points?: boolean
    previous?: Part<MovementTrailReading, Owned<MarkerProps, 'shape'>>
  }
  export type MovementTrailProps = RootProps & Regions<MovementTrailReading> & {
    points: readonly Point[]
    path?: MovementTrailReading['path']
    xRange?: AxisRange
    yRange?: AxisRange
    om?: false | MovementTrailOM
  }

  // Interpolate the authored segment opacities independently of the linear sample fade.
  const ramp = [0.16, 0.19, 0.23, 0.27, 0.32, 0.36, 0.41, 0.46, 0.52,
    0.57, 0.63, 0.69, 0.75, 0.81, 0.87, 0.93, 1]
  function opacity(fraction: number) {
    const position = fraction * (ramp.length - 1)
    const index = Math.floor(position)
    return ramp[index] + (ramp[Math.ceil(position)] - ramp[index]) * (position - index)
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import { padRange, pixelPath, project } from '../internal/position.js'
  import Grid from './Grid.svelte'
  import Marker from './Marker.svelte'

  let {
    points, path = 'fading', xRange = padRange, yRange = padRange, om, ...rest
  }: MovementTrailProps = $props()

  const reading: MovementTrailReading = $derived({
    points, path, xRange, yRange, previous: points.at(-2), latest: points.at(-1)
  })
  const grid = $derived(om && om.grid)
  const backdrop: Backdrop = $derived(typeof grid === 'object' ? grid : {})
  const showPoints = $derived(om === false ? false : om?.points ?? true)
  const previous = $derived(om === false ? false : om?.previous ?? true)
  const projected = $derived(points.map(point => project(point, xRange, yRange)))
  const prior = $derived(projected.at(-2))
  const latest = $derived(projected.at(-1))
  const segments = $derived(projected.slice(0, -1).map((start, i, starts) => ({
    start,
    d: pixelPath([start, projected[i + 1]]),
    fraction: path === 'solid' || starts.length === 1 ? 1 : i / (starts.length - 1)
  })))
  const summary = $derived(reading.latest
    ? `Movement trail, ${points.length} samples, latest X ${reading.latest.x}, Y ${reading.latest.y}`
    : 'Movement trail, no samples')
</script>

<Frame {...rest} family="MovementTrail" {reading} data-path={path}>
  <div class="trail">
    {#if grid}
      <div data-part="grid">
        {#if typeof grid === 'function'}
          {@render grid(reading)}
        {:else}
          <Grid {...backdrop} display="grid" {xRange} {yRange}
            point={undefined} previous={undefined} trail={undefined}
            om={backdrop.om === false ? false : { center: false, ...backdrop.om }} />
        {/if}
      </div>
    {/if}
    <svg width="128" height="128" role="img" aria-label={summary} shape-rendering="crispEdges">
      <g data-part="trace" fill={path === 'solid' ? 'var(--tt-blue)' : 'var(--tt-green)'}>
        {#each segments as segment}
          <path d={segment.d} style:filter={segment.fraction < 1 ? `opacity(${opacity(segment.fraction)})` : undefined} />
        {/each}
      </g>
      {#if showPoints && segments.length}
        <g data-part="points" fill="var(--tt-paper)">
          {#each segments as { start, fraction }}
            <rect x={start.x - 1} y={start.y - 1} width="3" height="3"
              style:filter={fraction < 1 ? `opacity(${0.2 + 0.8 * fraction})` : undefined} />
          {/each}
        </g>
      {/if}
    </svg>
    {#if previous && prior}
      <div class="marker" data-part="previous" style:left="{prior.x}px" style:top="{prior.y}px">
        {#if typeof previous === 'function'}
          {@render previous(reading)}
        {:else}
          <Marker {...(previous === true ? {} : previous)} shape="outline" />
        {/if}
      </div>
    {/if}
    {#if latest}
      <div class="marker" data-part="latest" style:left="{latest.x}px" style:top="{latest.y}px">
        <Marker shape="square" />
      </div>
    {/if}
  </div>
</Frame>

<style>
  .trail { position: relative; width: 128px; height: 128px; overflow: hidden; }
  svg, [data-part="grid"] { position: absolute; inset: 0; display: flex; }
  .marker { position: absolute; display: flex; transform: translate(-50%, -50%); }
</style>
