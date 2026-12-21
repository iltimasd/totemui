<script module lang="ts">
  import type { Point, Region, Regions, RootProps, Tone } from '../types.js'
  import type { BlipKind } from './Blip.svelte'

  export type ScopeBlip = Readonly<{
    id: string
    point: Point
    kind: BlipKind
    tone?: Tone
    tag?: string
  }>
  export type ScopeReading = Readonly<{
    blips: readonly ScopeBlip[]
    sweep: 'scanning' | 'still'
    angle: number
  }>
  export type ScopeOM = {
    rangeGrid?: boolean
    tags?: boolean
    caption?: boolean | Region<ScopeReading>
  }
  export type ScopeProps = RootProps & Regions<ScopeReading> & {
    blips: readonly ScopeBlip[]
    sweep?: ScopeReading['sweep']
    /** Clockwise degrees from twelve o'clock. Supplying an angle stops the clock. */
    angle?: number
    om?: false | ScopeOM
  }

  const center = 64
  const reach = 128 * 0.42

  /** Seven radials behind the sweep, a 32nd of a turn apart, inked only on the pixel checkerboard. */
  function trailPath(angle: number) {
    let path = ''
    for (let t = 1; t < 8; t++) {
      const a = (angle - t * 360 / 32) * Math.PI / 180
      const tx = Math.round(center + Math.sin(a) * reach), ty = Math.round(center - Math.cos(a) * reach)
      const dx = Math.abs(tx - center), dy = Math.abs(ty - center)
      const sx = center < tx ? 1 : -1, sy = center < ty ? 1 : -1
      let x = center, y = center, error = dx - dy
      for (;;) {
        if ((x + y) % 2 === 0) path += `M${x} ${y}h1v1h-1Z`
        if (x === tx && y === ty) break
        const twice = 2 * error
        if (twice > -dy) { error -= dy; x += sx }
        if (twice < dx) { error += dx; y += sy }
      }
    }
    return path
  }
</script>

<script lang="ts">
  import { prefersReducedMotion } from 'svelte/motion'
  import Frame from '../internal/Frame.svelte'
  import { padRange, project } from '../internal/position.js'
  import scanning from '../assets/f7cd47ac11d15fe4.svg'
  import still from '../assets/277ffd8bf87b4f91.svg'
  import Blip from './Blip.svelte'
  import Grid from './Grid.svelte'

  let { blips, sweep = 'scanning', angle, om = {}, ...rest }: ScopeProps = $props()
  let plot: HTMLDivElement
  let phase = $state(0)
  const origin = $derived(sweep === 'still' ? 45 : 0)
  const reading: ScopeReading = $derived({
    blips, sweep, angle: angle ?? (sweep === 'still' ? origin : phase)
  })
  const caption = $derived(om && om.caption)
  const description = $derived([sweep + ' scope', ...blips.map(({ tag, kind, point }) =>
    [om && om.tags && tag, kind, 'X ' + point.x, 'Y ' + point.y].filter(Boolean).join(' ')
  )].join(', '))

  $effect(() => {
    if (sweep !== 'scanning' || angle !== undefined || prefersReducedMotion.current) return
    let visible = false
    let clock: number | undefined
    function update() {
      window.clearInterval(clock)
      if (visible && !document.hidden) {
        clock = window.setInterval(() => phase = (phase + 4) % 360, 1000 / 15)
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    observer.observe(plot)
    document.addEventListener('visibilitychange', update)
    return () => {
      window.clearInterval(clock)
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  })
</script>

<Frame {...rest} family="Scope" {reading}>
  <div bind:this={plot} data-part="plot" role="img" aria-label={description}>
    {#if om && om.rangeGrid !== false}
      <Grid system="polar" xRange={padRange} yRange={padRange} om={{ center: false }} />
    {/if}
    <svg data-part="trail" width="128" height="128" aria-hidden="true">
      <path fill="var(--tt-line)" d={trailPath(reading.angle)} />
    </svg>
    <img alt="" data-part="sweep" src={sweep === 'still' ? still : scanning}
      style:transform="rotate({reading.angle - origin}deg)" />
    {#each blips as blip (blip.id)}
      {@const pos = project(blip.point, padRange, padRange)}
      <div data-part="blip" style:left="{pos.x}px" style:top="{pos.y}px">
        <Blip kind={blip.kind} tone={blip.tone}>
          {#snippet above({ tone })}
            {#if om && om.tags && blip.tag !== undefined}
              <span data-part="tag" class:left={pos.x > 64} style:background="var(--tt-{tone})"
                style:top="{Math.max(-pos.y + 1, Math.min(-8, 112 - pos.y))}px">{blip.tag}</span>
            {/if}
          {/snippet}
        </Blip>
      </div>
    {/each}
    {#if caption}
      <div data-part="caption">
        {#if typeof caption === 'function'}{@render caption(reading)}{:else}SCOPE{/if}
      </div>
    {/if}
  </div>
</Frame>

<style>
  [data-part="plot"] {
    position: relative;
    width: 128px;
    height: 128px;
    overflow: hidden;
    background: var(--tt-ink);
    --tt-gap: 0px;
  }
  [data-part="plot"]::after {
    content: '';
    position: absolute;
    inset: 0;
    border: 1px solid var(--tt-line);
    pointer-events: none;
  }
  svg { position: absolute; inset: 0; }
  img { position: absolute; inset: 1px; image-rendering: pixelated; }
  [data-part="blip"] { position: absolute; display: grid; place-content: center; width: 1px; height: 1px; }
  [data-part="tag"] {
    position: absolute;
    left: 8px;
    height: 15px;
    padding: 0 2px;
    color: var(--tt-ink);
    white-space: nowrap;
  }
  [data-part="tag"].left { left: auto; right: 8px; }
  [data-part="caption"] {
    position: absolute;
    left: 3px;
    top: 111px;
    min-width: 42px;
    height: 15px;
    padding-left: 1px;
    background: var(--tt-ink);
    color: var(--tt-muted);
  }
</style>
