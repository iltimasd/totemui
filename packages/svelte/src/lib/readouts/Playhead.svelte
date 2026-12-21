<script module lang="ts">
  import type { Regions, RootProps } from '../types.js'
  import checker from '../assets/7d071b5c0ad3aff4.svg'
  import overlay from '../assets/10a55cdaef5353b4.svg'

  export type PlayheadReading = Readonly<{ treatment: 'checker' | 'solid' | 'overlay' }>
  export type PlayheadOM = { now?: boolean }
  export type PlayheadProps = RootProps & Regions<PlayheadReading> & {
    treatment?: PlayheadReading['treatment']
    om?: false | PlayheadOM
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'

  let { treatment = 'checker', om, ...rest }: PlayheadProps = $props()
  const reading: PlayheadReading = $derived({ treatment })
</script>

<Frame {...rest} family="Playhead" {reading} data-treatment={treatment}>
  <div class="playhead" class:overlay={treatment === 'overlay'}>
    {#if treatment !== 'solid'}
      <span data-part="dither" style:background-image={`url("${treatment === 'overlay' ? overlay : checker}")`}></span>
    {/if}
    <span data-part="cursor"></span>
    {#if treatment !== 'overlay'}
      <span data-part="baseline"></span>
    {/if}
    {#if om !== false && om?.now !== false}
      <span data-part="now">NOW</span>
    {/if}
  </div>
</Frame>

<style>
  .playhead {
    --cursor: 79px;
    position: relative;
    width: 144px;
    height: 56px;
    overflow: hidden;
  }

  .overlay {
    --cursor: 24px;
    width: 56px;
    height: var(--tt-playhead-height, 80px);
    overflow: visible;
  }

  [data-part="dither"] {
    position: absolute;
    top: 0;
    left: calc(var(--cursor) - 24px);
    width: 24px;
    height: 100%;
    background-repeat: repeat-y;
  }

  [data-part="cursor"] {
    position: absolute;
    top: 0;
    left: var(--cursor);
    width: 1px;
    height: 100%;
    background: var(--tt-paper);
  }

  [data-part="cursor"]::before {
    content: '';
    position: absolute;
    left: -2px;
    width: 5px;
    height: 3px;
    background: inherit;
  }

  [data-part="baseline"] {
    position: absolute;
    inset: auto 0 0;
    height: 1px;
    background: var(--tt-line);
  }

  [data-part="now"] {
    position: absolute;
    top: 2px;
    left: var(--tt-playhead-now-left, calc(var(--cursor) + 4px));
    box-sizing: border-box;
    width: 28px;
    height: 13px;
    padding-left: 2px;
    line-height: 13px;
    color: var(--tt-ink);
    background: var(--tt-green);
  }
  .overlay [data-part="now"] { letter-spacing: .875px; }
</style>
