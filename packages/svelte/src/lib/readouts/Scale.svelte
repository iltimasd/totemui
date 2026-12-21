<script module lang="ts">
  import type { Orientation, Regions, RootProps } from '../types.js'

  export type ScaleReading = Readonly<{
    min: number
    max: number
    orientation: Orientation
    ticks: readonly number[]
  }>
  export type ScaleOM = { limits?: boolean; labels?: boolean; divisions?: boolean }
  export type ScaleProps = RootProps & Regions<ScaleReading> & {
    min?: number
    max?: number
    orientation?: Orientation
    ticks?: readonly number[]
    format?: (value: number) => string
    om?: false | ScaleOM
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import left from '../assets/a9f624c70e84e4c2.svg'
  import middle from '../assets/6e0fc4d56c47485c.svg'
  import right from '../assets/2c148a208b12d83f.svg'
  import top from '../assets/7462de4955cab428.svg'
  import upper from '../assets/1eacab8d6ef3fd2c.svg'
  import lower from '../assets/3d4388f042218be6.svg'
  import bottom from '../assets/040bf5823211d951.svg'

  let { min = 0, max = 100, orientation = 'horizontal', ticks, format = String, om, ...rest }: ScaleProps = $props()
  const vertical = $derived(orientation === 'vertical')
  const limits = $derived(om !== false && om?.limits !== false)
  const labels = $derived(om !== false && om?.labels !== false)
  const values = $derived(ticks
    ? [...new Set(ticks)].filter(value => value >= min && value <= max).sort((a, b) => a - b)
    : [min, min + (max - min) / 4, min + (max - min) / 2, min + 3 * (max - min) / 4, max])
  const reading: ScaleReading = $derived({ min, max, orientation, ticks: values })
  const positions = $derived(values.map(value => Math.round(180 * ((value - min) / (max - min)))))

  // Half-pixel divisions snap away from the center to keep the scale symmetric.
  function division(a: number, b: number) {
    const midpoint = (a + b) / 2
    return midpoint < 90 ? Math.floor(midpoint) : Math.ceil(midpoint)
  }
</script>

<Frame {...rest} family="Scale" {reading}>
  <span class="scale" class:vertical>
    <span data-part="ticks" aria-hidden="true">
      {#if !ticks}
        {#if vertical}
          <img src={top} alt="" style="top: 0" />
          <img src={upper} alt="" style="top: 23px" />
          <img src={lower} alt="" style="top: 113px" />
          <img src={bottom} alt="" style="top: 158px" />
        {:else}
          <img src={left} alt="" style="left: 0" />
          <img src={middle} alt="" style="left: 66px" />
          <img src={right} alt="" style="left: 156px" />
        {/if}
      {/if}
      {#each positions as pos, i}
        {#if ticks || (vertical ? pos === 90 : pos === 45 || pos === 135)}
          <span class="tick" style:--pos="{pos}px"></span>
        {/if}
        {#if om && om.divisions && i > 0}
          <span class="tick minor" data-part="division" style:--pos="{division(positions[i - 1], pos)}px"></span>
        {/if}
      {/each}
    </span>
    {#if limits || labels}
      <span class="numbers">
        {#each values as value, i}
          {@const limit = value === min || value === max}
          {#if limit ? limits : labels}
            <span data-part={limit ? 'limit' : 'label'} class:start={value === min} class:end={value === max}
              class:middle={positions[i] === 90} style:--pos="{positions[i]}px">{format(value)}</span>
          {/if}
        {/each}
      </span>
    {/if}
  </span>
</Frame>

<style>
  .scale {
    display: flex;
    flex-direction: column;
    gap: 3px;
    width: 181px;
    color: var(--tt-muted);
    white-space: nowrap;
  }
  .vertical { flex-direction: row; width: auto; height: 181px; }
  [data-part="ticks"], .numbers { position: relative; }
  [data-part="ticks"] { height: 6px; box-shadow: inset 0 -2px currentColor; }
  .vertical [data-part="ticks"] { width: 6px; height: auto; box-shadow: inset -2px 0 currentColor; }
  img, .tick, .numbers span { position: absolute; }
  .tick { left: var(--pos); top: 0; width: 1px; height: 4px; background: currentColor; }
  .minor { top: 2px; height: 2px; }
  .vertical .tick { left: 0; top: auto; bottom: var(--pos); width: 4px; height: 1px; }
  .vertical .minor { left: 2px; width: 2px; }
  .numbers { height: 13px; top: 1px; }
  .numbers span { left: var(--pos); transform: translateX(-50%); }
  .numbers .start { transform: none; }
  /* Center the glyph ink over the single-pixel tick, accounting for trailing tracking. */
  .scale:not(.vertical) [data-part="label"] {
    left: calc(var(--pos) + 0.5px);
    -webkit-font-smoothing: antialiased;
  }
  .numbers .end { left: auto; right: -1px; transform: none; }
  .middle { color: var(--tt-blue); }
  .vertical .numbers { display: grid; min-width: 24px; height: auto; }
  .vertical .numbers span {
    position: relative;
    grid-area: 1 / 1;
    align-self: end;
    left: 0;
    bottom: clamp(0px, var(--pos) - 6px, 168px);
    transform: none;
  }
</style>
