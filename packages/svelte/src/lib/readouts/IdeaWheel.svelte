<script module lang="ts">
  import type { Regions, RootProps } from '../types.js'
  import north from '../assets/f5ec293fe4888433.svg'
  import northEast from '../assets/5e1d033ec953470d.svg'
  import east from '../assets/43edb078eb13b869.svg'
  import southEast from '../assets/32693f5ae8b0e38c.svg'
  import south from '../assets/0f364d70ffb286ec.svg'
  import southWest from '../assets/4f0c66fb9edcd9f9.svg'
  import west from '../assets/ca4c0f7c26b20edf.svg'
  import northWest from '../assets/24a7694960a6f91f.svg'

  const needles = [north, northEast, east, southEast, south, southWest, west, northWest]

  // Rasterize on the same 2 px grid as the eight resting needles.
  function pointerNeedle(angle: number) {
    const radians = angle * Math.PI / 180
    const dx = Math.round(22 * Math.sin(radians))
    const dy = Math.round(-22 * Math.cos(radians))
    const steps = Math.max(Math.abs(dx), Math.abs(dy))
    let path = ''
    for (let i = 1; i < steps; i++) {
      const x = 24 + Math.round(dx * i / steps)
      const y = 24 + Math.round(dy * i / steps)
      path += `M${x} ${y}h1v1h-1Z`
    }
    return { path, x: 23 + dx, y: 23 + dy }
  }

  export type WheelItem = Readonly<{ id: string; label: string; pinned?: boolean }>
  export type IdeaWheelReading = Readonly<{
    items: readonly WheelItem[]
    selection: string
    selected?: WheelItem
  }>
  export type IdeaWheelOM = { needle?: boolean; caption?: boolean }
  export type IdeaWheelProps = RootProps & Regions<IdeaWheelReading> & {
    /** Eight slots clockwise from twelve o'clock. */
    items: readonly WheelItem[]
    selection: string
    /** Optional needle angle in clockwise degrees from twelve o'clock. */
    angle?: number
    om?: false | IdeaWheelOM
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import outer from '../assets/5c10ea2ecd914394.svg'
  import inner from '../assets/3bd704f84bd4c9de.svg'

  let { items, selection, angle, om = {}, ...rest }: IdeaWheelProps = $props()
  const index = $derived(items.findIndex(item => item.id === selection))
  const selected = $derived(needles[index] ? items[index] : undefined)
  const needle = $derived(angle !== undefined && Number.isFinite(angle) ? pointerNeedle(angle) : null)
  const reading: IdeaWheelReading = $derived({ items, selection, selected })
</script>

<Frame {...rest} family="IdeaWheel" {reading} data-selection={selection}>
  <div class="wheel">
    <div data-part="dial" role="img" aria-label={selected ? 'Wheel, ' + selected.label : 'Wheel'}>
      <img alt="" src={outer} style="inset: 17px" />
      <img alt="" src={inner} style="inset: 34px" />
      {#if om && om.needle !== false && selected}
        {#if needle}
          <svg data-part="needle" aria-hidden="true" width="96" height="96" viewBox="0 0 48 48"
            shape-rendering="crispEdges" fill="var(--tt-paper)">
            <path d={needle.path} />
            <rect x="23" y="23" width="3" height="3" />
            <rect x="24" y="24" width="1" height="1" fill="var(--tt-line)" />
            <rect x={needle.x} y={needle.y} width="3" height="3" />
          </svg>
        {:else}
          <img data-part="needle" alt="" src={needles[index]} style="inset: 8px" />
        {/if}
      {/if}
    </div>
    {#if om && om.caption !== false}<div data-part="caption">WHEEL</div>{/if}
  </div>
</Frame>

<style>
  [data-part="dial"] {
    position: relative;
    width: 112px;
    height: 112px;
    background: var(--tt-ink);
    box-shadow: inset 0 0 0 1px var(--tt-line);
  }

  img { position: absolute; }
  svg { position: absolute; inset: 8px; }
  [data-part="caption"] { box-sizing: border-box; padding-top: 1px; letter-spacing: .875px; height: 15px; color: var(--tt-muted); }
</style>
