<script module lang="ts">
  import type { Part, Regions, RootProps } from '../types.js'
  import type { TimeProps } from './Time.svelte'
  import on from '../assets/4439470c6b9081d4.svg'
  import off from '../assets/e6ac696c76cd7dcd.svg'
  import selected from '../assets/3b3e3ba6c4e94266.svg'
  import pending from '../assets/04c342fb14e2889d.svg'

  const indicators = {
    on: { asset: on, tone: 'green' },
    off: { asset: off, tone: 'muted' },
    selected: { asset: selected, tone: 'blue' },
    pending: { asset: pending, tone: 'pink' }
  }

  export type StateLampReading = Readonly<{ state: keyof typeof indicators }>
  export type StateLampOM = {
    word?: boolean
    elapsed?: Part<StateLampReading, number | Omit<TimeProps, 'format' | 'value'> & { value: number }>
  }
  export type StateLampProps = RootProps & Regions<StateLampReading> & {
    state: StateLampReading['state']
    om?: false | StateLampOM
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import Time from './Time.svelte'

  let { state, om, ...rest }: StateLampProps = $props()
  const reading: StateLampReading = $derived({ state })
  const indicator = $derived(indicators[state])
  const elapsed = $derived(om && om.elapsed)
</script>

<Frame {...rest} family="StateLamp" {reading}>
  <div class="lamp" data-state={state}>
    <span role="img" aria-label={state} style:color={`var(--tt-${indicator.tone})`}>
      <span data-part="indicator" style:mask-image={`url("${indicator.asset}")`}></span>
      {#if om !== false && om?.word !== false}
        <span data-part="word">{state.toUpperCase()}</span>
      {/if}
    </span>
    {#if elapsed !== false && elapsed !== undefined}
      <div data-part="elapsed">
        {#if typeof elapsed === 'function'}{@render elapsed(reading)}
        {:else if typeof elapsed === 'number'}<Time format="elapsed" value={elapsed} />
        {:else}<Time {...elapsed} format="elapsed" />{/if}
      </div>
    {/if}
  </div>
</Frame>

<style>
  .lamp, [role="img"] {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }

  [data-part="indicator"] {
    width: 11px;
    height: 13px;
    background: currentColor;
    mask-size: 100% 100%;
  }

  [data-part="word"] {
    position: relative;
    top: 1px;
  }

  [data-part="elapsed"]:empty { display: none; }
</style>
