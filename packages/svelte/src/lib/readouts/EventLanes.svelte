<script module lang="ts">
  import type { Interval, Owned, Part, Regions, RootProps, Tone } from '../types.js'
  import type { MarkerShape } from './Marker.svelte'
  import type { PlayheadProps } from './Playhead.svelte'

  export type LaneEvent = Readonly<{ time: number; shape: MarkerShape; tone?: Tone; detail?: boolean }>
  export type Track = Readonly<{ id: string; label: string; events: readonly LaneEvent[] }>
  export type EventLanesReading = Readonly<{
    tracks: readonly Track[]
    window: Interval
    density: 'full' | 'sparse'
  }>
  export type EventLanesOM = {
    labels?: boolean
    playhead?: Part<EventLanesReading, Owned<PlayheadProps, 'treatment'> & { at: number }>
  }
  export type EventLanesProps = RootProps & Regions<EventLanesReading> & {
    tracks: readonly Track[]
    window: Interval
    /** Sparse hides only events the host flagged as secondary detail. */
    density?: EventLanesReading['density']
    om?: false | EventLanesOM
  }

  const width = 174
  const rowHeight = 20
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import { timePixel } from '../internal/timeline.js'
  import Marker from './Marker.svelte'
  import Playhead from './Playhead.svelte'

  let { tracks, window: interval, density = 'full', om, ...rest }: EventLanesProps = $props()
  const reading: EventLanesReading = $derived({ tracks, window: interval, density })
  const labels = $derived(om !== false && om?.labels !== false)
  const playhead = $derived(om && om.playhead)

  function visible(time: number) {
    return time >= interval[0] && time <= interval[1]
  }
  const lanes = $derived(tracks.map(track => ({
    ...track,
    events: track.events.filter(event => visible(event.time) && (density === 'full' || !event.detail))
  })))
</script>

<Frame {...rest} family="EventLanes" {reading} data-density={density}>
  {#if labels}
    <div data-part="labels" aria-hidden="true">
      {#each tracks as track (track.id)}
        <div style:height="{rowHeight}px">{track.label}</div>
      {/each}
    </div>
  {/if}
  <div class="plot" style:width="{width}px">
    {#each lanes as track (track.id)}
      {@const events = track.events.map(e => `${e.shape} at ${e.time}s`).join(', ')}
      <div data-part="track" data-track={track.id} style:height="{rowHeight}px"
        role="img" aria-label={`${track.label}, ${events || 'no events'}`}>
        <div data-part="rule"></div>
        {#each track.events as event}
          <div data-part="event" class:tick={event.shape === 'tick'}
            style:left="{timePixel(event.time, interval, width)}px">
            <Marker shape={event.shape} tone={event.tone} />
          </div>
        {/each}
      </div>
    {/each}
    {#if playhead && tracks.length}
      {#if typeof playhead === 'function'}
        <div data-part="playhead">{@render playhead(reading)}</div>
      {:else if visible(playhead.at)}
        {@const { at, ...props } = playhead}
        {@const x = timePixel(at, interval, width)}
        <div
          data-part="playhead" role="img" aria-label={`Playhead at ${at}s`}
          style:left="{x - 24}px"
          style:--tt-playhead-now-left={x + 32 > width ? '-8px' : undefined}
          style:--tt-playhead-height="{tracks.length * rowHeight}px"
        >
          <Playhead {...props} treatment="overlay" />
        </div>
      {/if}
    {/if}
  </div>
</Frame>

<style>
  [data-part="labels"] {
    width: 26px;
    color: var(--tt-muted);
    white-space: nowrap;
    overflow: hidden;
  }

  [data-part="labels"] > div { box-sizing: border-box; padding-top: 4px; letter-spacing: .875px; }
  .plot { position: relative; overflow: hidden; }
  [data-part="track"] { position: relative; }
  [data-part="rule"] {
    position: absolute;
    inset: 50% 0 auto;
    height: 1px;
    background: var(--tt-line);
  }

  [data-part="event"] {
    position: absolute;
    top: 0;
    height: 100%;
    width: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  [data-part="event"].tick { top: 1px; }
  [data-part="playhead"] { position: absolute; top: 0; left: 0; }
</style>
