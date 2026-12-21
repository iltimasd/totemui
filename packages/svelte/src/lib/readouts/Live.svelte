<script module lang="ts">
  import type { Regions, RootProps } from '../types.js'
  import dim from '../assets/d9f20f1d837e0586.svg'
  import bright from '../assets/8429f1ab19db2c96.svg'

  const activity = {
    live: { strip: dim, word: 'LIVE', tone: 'red' },
    held: { strip: bright, word: 'HOLD', tone: 'pink' },
    offline: { strip: dim, word: 'IDLE', tone: 'muted' }
  }

  export type LiveReading = Readonly<{ state: keyof typeof activity }>
  export type LiveOM = { word?: boolean }
  export type LiveProps = RootProps & Regions<LiveReading> & {
    state: LiveReading['state']
    om?: false | LiveOM
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'

  let { state, om, ...rest }: LiveProps = $props()
  const reading: LiveReading = $derived({ state })
  const indicator = $derived(activity[state])
</script>

<Frame {...rest} family="Live" {reading} data-state={state}>
  <div role="img" aria-label={state}>
    <img data-part="strip" src={indicator.strip} width="96" height="12" alt="" />
    {#if om !== false && om?.word !== false}
      <span data-part="word" style:color={`var(--tt-${indicator.tone})`}>{indicator.word}</span>
    {/if}
  </div>
</Frame>

<style>
  [role="img"] {
    display: flex;
    height: 15px;
    gap: 4px;
  }

  [data-part="strip"] { margin-top: 1px; }
  [data-part="word"] {
    position: relative;
    top: 1px;
    letter-spacing: 0.875px;
    width: 32px;
  }
</style>
