<script module lang="ts">
  import type { Region, Regions, RootProps } from '../types.js'

  export type CalloutReading = Readonly<{
    lines: readonly [string, string, string?]
    accent: 'neutral' | 'signal' | 'secondary'
  }>
  export type CalloutOM = { third?: boolean | Region<CalloutReading> }
  export type CalloutProps = RootProps & Regions<CalloutReading> & {
    lines: CalloutReading['lines']
    accent?: CalloutReading['accent']
    om?: false | CalloutOM
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'

  let { lines, accent = 'neutral', om, ...rest }: CalloutProps = $props()
  const reading: CalloutReading = $derived({ lines, accent })
  const third = $derived(om && om.third)
</script>

<Frame {...rest} family="Callout" {reading} data-accent={accent}>
  <div class="callout" class:signal={accent === 'signal'} class:secondary={accent === 'secondary'}>
    <span data-part="first">{lines[0]}</span>
    <span data-part="second">{lines[1]}</span>
    {#if typeof third === 'function'}
      <div data-part="third">{@render third(reading)}</div>
    {:else if third !== false && lines[2]}
      <span data-part="third">{lines[2]}</span>
    {/if}
  </div>
</Frame>

<style>
  .callout {
    --accent: var(--tt-paper);
    position: relative;
    display: grid;
    align-content: start;
    box-sizing: border-box;
    min-width: 72px;
    min-height: 56px;
    padding-inline-start: 8px;
  }

  .signal { --accent: var(--tt-blue); }
  .secondary { --accent: var(--tt-pink); }
  [data-part="first"] { color: var(--accent); }

  .callout::before {
    content: '';
    position: absolute;
    inset: 0 auto 0 0;
    width: 4px;
    box-sizing: border-box;
    border: 1px solid var(--accent);
    border-right: 0;
  }

  span {
    white-space: pre;
    letter-spacing: 0.875px;
  }
</style>
