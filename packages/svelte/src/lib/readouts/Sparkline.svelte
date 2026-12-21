<script module lang="ts">
  import type { Owned, Part, Regions, RootProps } from '../types.js'
  import type { ValueProps } from './Value.svelte'

  export type SparklineReading = Readonly<{
    samples: readonly number[]
    plot: 'line' | 'stepped' | 'bars' | 'filled'
    min: number
    max: number
    latest: number | undefined
    low: number | undefined
    high: number | undefined
  }>
  export type SparklineOM = {
    window?: Part<SparklineReading, number>
    latest?: Part<SparklineReading, Owned<ValueProps, 'value'>>
    extrema?: Part<SparklineReading, true>
  }
  export type SparklineProps = RootProps & Regions<SparklineReading> & {
    samples: readonly number[]
    plot?: SparklineReading['plot']
    min?: number
    max?: number
    om?: false | SparklineOM
  }

  const colors = { line: 'blue', stepped: 'green', bars: 'pink', filled: 'red' }
  type Point = { x: number; y: number; value: number }

  function project(samples: readonly number[], plot: SparklineReading['plot'], min: number, max: number) {
    if (!Number.isFinite(min) || !Number.isFinite(max) || !(min < max)) {
      throw new RangeError('Sparkline requires finite bounds with min < max')
    }
    // A connected trace occupies one vertical interval per pixel column, even
    // when many samples project to the same x. Keep both ends of each spike.
    const top = new Uint8Array(165).fill(47)
    const bottom = new Uint8Array(165)
    const fill = new Uint8Array(165).fill(46)
    function mark(x: number, y: number) {
      top[x] = Math.min(top[x], y)
      bottom[x] = Math.max(bottom[x], y)
    }

    let low: Point | undefined
    let high: Point | undefined
    let latest: Point | undefined
    let count = 0
    const spacing = samples.length > 1 ? 162 / (samples.length - 1) : 162
    for (let i = 0; i < samples.length; i++) {
      const value = samples[i]
      if (!Number.isFinite(value)) continue
      count++
      const x = samples.length === 1 ? 163 : 1 + Math.round(i * spacing)
      const fraction = Math.max(0, Math.min(1, (value - min) / (max - min)))
      const y = Math.round(43 - fraction * 40)
      const point = { x, y, value }
      if (!low || value < low.value) low = point
      if (!high || value > high.value) high = point

      mark(x, y)
      if (plot === 'bars') {
        if (spacing >= 4) {
          mark(x - 1, y)
          mark(x + 1, y)
        }
      } else if (latest) {
        const dx = x - latest.x
        const dy = y - latest.y
        if (plot === 'stepped') {
          for (let column = latest.x + 1; column <= x; column++) mark(column, latest.y)
        } else {
          // Round distance along the dominant axis, breaking ties toward the next point.
          const steps = Math.max(dx, Math.abs(dy))
          for (let j = 1; j < steps; j++) {
            mark(latest.x + Math.round(j * dx / steps),
              latest.y + Math.sign(dy) * Math.round(j * Math.abs(dy) / steps))
          }
          if (plot === 'filled') {
            for (let j = 0; j < dx; j++) {
              fill[latest.x + j] = Math.round(latest.y + j * dy / dx) + 2
            }
          }
        }
      }
      latest = point
    }

    let trace = ''
    let checker = ''
    for (let x = 0; x < top.length; x++) {
      if (top[x] === 47) continue
      const end = plot === 'bars' ? 46 : bottom[x] + 1
      trace += `M${x} ${top[x]}h1V${end}H${x}Z`
      for (let y = fill[x] + ((fill[x] + x) % 2); y < 46; y += 2) {
        checker += `M${x} ${y}h1v1h-1Z`
      }
    }
    return { low, high, latest, count, trace, checker }
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import Label from './Label.svelte'
  import Value from './Value.svelte'
  import midline from '../assets/58a006ef502604d4.svg'

  let { samples, plot = 'line', min = 0, max = 100, om, ...rest }: SparklineProps = $props()
  const graph = $derived(project(samples, plot, min, max))
  const reading: SparklineReading = $derived({
    samples, plot, min, max, latest: graph.latest?.value, low: graph.low?.value, high: graph.high?.value
  })
  const span = $derived(om && om.window)
  const extrema = $derived(om && om.extrema)
  const latest = $derived(om === false ? false : om?.latest ?? true)
  const summary = $derived(graph.count
    ? `${graph.count} samples, low ${reading.low}, high ${reading.high}, latest ${reading.latest}`
    : 'No samples')
</script>

<Frame {...rest} family="Sparkline" {reading} data-plot={plot}>
  <div class="sparkline">
    <svg width="165" height="47" role="img" aria-label={summary} shape-rendering="crispEdges"
      style:background-image={`url("${midline}")`}>
      {#if graph.checker}
        <path data-part="fill" d={graph.checker} fill="var(--tt-red)" opacity="0.56" />
      {/if}
      {#if graph.latest}
        <path data-part="trace" d={graph.trace} fill={`var(--tt-${colors[plot]})`} />
        <rect data-part="point" x={graph.latest.x - 1} y={graph.latest.y - 1} width="3" height="3" fill="var(--tt-paper)" />
      {/if}
      {#if extrema && graph.low && graph.high}
        <rect data-part="low" x={graph.low.x - 1} y={graph.low.y - 1} width="3" height="3" fill="var(--tt-pink)" />
        <rect data-part="high" x={graph.high.x - 1} y={graph.high.y - 1} width="3" height="3" fill="var(--tt-green)" />
      {/if}
    </svg>
    {#if span !== undefined && span !== false}
      <div data-part="window">
        {#if typeof span === 'function'}
          {@render span(reading)}
        {:else}
          <Label text={`${span}s`} tone="muted" />
        {/if}
      </div>
    {/if}
    {#if extrema && graph.low && graph.high}
      <div data-part="extrema">
        {#if typeof extrema === 'function'}
          {@render extrema(reading)}
        {:else}
          <Label text="L" tone="pink" /><Value value={graph.low.value} treatment="plain" />
          <Label text="H" tone="green" /><Value value={graph.high.value} treatment="plain" />
        {/if}
      </div>
    {/if}
    {#if latest && graph.latest}
      <div data-part="latest">
        {#if typeof latest === 'function'}
          {@render latest(reading)}
        {:else}
          <Value {...(latest === true ? {} : latest)} value={graph.latest.value} />
        {/if}
      </div>
    {/if}
  </div>
</Frame>

<style>
  .sparkline {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    width: 165px;
    column-gap: var(--tt-gap);
    --tt-label-tracking: 1px;
  }
  svg { flex: none; background: center no-repeat; }
  [data-part="low"], [data-part="high"] {
    stroke: var(--tt-ink);
    stroke-width: 2;
    paint-order: stroke;
  }
  .sparkline > div {
    display: flex;
    align-items: center;
    gap: 4px;
    padding-top: 6px;
  }
  .sparkline > div:empty { display: none; }
</style>
