<script module lang="ts">
  import type { Part, Regions, RootProps } from '../types.js'

  /** Elapsed time and visible span are in seconds. */
  export type TimeAxisReading = Readonly<{
    elapsed: number
    span: number
    ticks: 'none' | 'major'
  }>
  export type TimeAxisOM = { clock?: Part<TimeAxisReading, Date> }
  export type TimeAxisProps = RootProps & Regions<TimeAxisReading> & {
    elapsed: number
    span: number
    ticks?: TimeAxisReading['ticks']
    om?: false | TimeAxisOM
  }

</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import Time from './Time.svelte'
  import { durationText } from '../internal/timeline.js'

  let { elapsed, span, ticks = 'none', om, ...rest }: TimeAxisProps = $props()
  const reading: TimeAxisReading = $derived({ elapsed, span, ticks })
  const clock = $derived(om && om.clock)
</script>

<Frame {...rest} family="TimeAxis" {reading} data-ticks={ticks}>
  <div class="axis">
    <span data-part="elapsed">{durationText(elapsed)}</span>
    {#if clock}
      <div data-part="clock">
        {#if typeof clock === 'function'}
          {@render clock(reading)}
        {:else}
          <Time format="clock" value={clock} style="color: inherit" />
        {/if}
      </div>
    {/if}
    <span data-part="span">{span}s</span>
    <div data-part="baseline" aria-hidden="true">
      {#if ticks === 'major'}
        {#each [0, 44, 89, 134, 179] as x}
          <span data-part="tick" style:left="{x}px"></span>
        {/each}
      {/if}
    </div>
  </div>
</Frame>

<style>
  .axis {
    position: relative;
    width: 180px;
    height: 28px;
    white-space: nowrap;
    color: var(--tt-muted);
  }

  [data-part] { position: absolute; }
  [data-part="elapsed"] {
    top: 7px;
    left: 0;
    box-sizing: border-box;
    min-width: 43px;
    letter-spacing: .875px;
    padding-inline: 2px 1px;
    background: var(--tt-paper);
    color: var(--tt-ink);
  }

  [data-part="clock"] { display: flex; top: 6px; left: 58px; color: var(--tt-blue); }
  [data-part="span"] { top: 7px; right: 0; }
  [data-part="baseline"] { inset: auto 0 0; height: 2px; background: currentColor; }
  [data-part="tick"] { bottom: 100%; width: 1px; height: 4px; background: currentColor; }
</style>
