<script module lang="ts">
  import type { Regions, RootProps } from '../types.js'

  export type FrequencyTagReading = Readonly<{
    frequency: string
    state: 'selected' | 'idle' | 'live'
  }>
  export type FrequencyTagOM = { leader?: boolean }
  export type FrequencyTagProps = RootProps & Regions<FrequencyTagReading> & {
    frequency: string
    state?: FrequencyTagReading['state']
    om?: false | FrequencyTagOM
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'

  let { frequency, state = 'selected', om, ...rest }: FrequencyTagProps = $props()
  const reading: FrequencyTagReading = $derived({ frequency, state })
</script>

<Frame {...rest} family="FrequencyTag" {reading} data-state={state}>
  <div class="tag">
    {#if om !== false && om?.leader !== false}
      <span data-part="leader" aria-hidden="true"></span>
    {/if}
    <span data-part="frequency" class:selected={state === 'selected'} class:live={state === 'live'}>{frequency}</span>
  </div>
</Frame>

<style>
  .tag {
    position: relative;
    padding: 0 1px 0 16px;
  }

  [data-part="leader"] {
    position: absolute;
    inset: 0 auto 0 11px;
    width: 1px;
    background: var(--tt-muted);
  }

  [data-part="frequency"] {
    display: block;
    box-sizing: border-box;
    min-width: 53px;
    height: 15px;
    padding: 0 1px 0 2px;
    white-space: pre;
    letter-spacing: .875px; line-height: 13px;
    border: 1px solid var(--tt-muted);
    background: var(--tt-ink);
  }

  .selected {
    height: 14px;
    border: none;
    color: var(--tt-ink);
    background: var(--tt-paper);
  }

  .live {
    color: var(--tt-green);
    border-color: currentColor;
  }
</style>
