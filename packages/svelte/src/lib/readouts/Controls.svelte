<script module lang="ts">
  import type { Snippet } from 'svelte'
  import type { Regions, RootProps } from '../types.js'

  export type ControlsReading = Readonly<{
    palette: string
    motion: string
    variants: string
    layout: 'panel' | 'inline'
  }>
  export type ControlsOM = Record<string, never>
  export type ControlsProps = RootProps & Regions<ControlsReading> & {
    palette: string
    motion: string
    variants: string
    motionControl?: Snippet
    layout?: ControlsReading['layout']
    om?: false | ControlsOM
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'

  let { palette, motion, motionControl, variants, layout = 'panel', om: _om, ...rest }: ControlsProps = $props()
  const reading: ControlsReading = $derived({ palette, motion, variants, layout })
</script>

<Frame {...rest} family="Controls" {reading} data-layout={layout}>
  {#if layout === 'inline'}
    <div data-part="inline">
      <span data-part="palette">{palette}</span>
      <span data-part="variants">{variants}</span>
      <span data-part="motion">{#if motionControl}{@render motionControl()}{:else}{motion}{/if}</span>
    </div>
  {:else}
    <div data-part="panel">
      <div data-part="tab">CTRL</div>
      <dl>
        <div>
          <dt>Palette</dt>
          <dd data-part="palette">{palette}</dd>
        </div>
        <div>
          <dt>Motion</dt>
          <dd data-part="motion">{#if motionControl}{@render motionControl()}{:else}{motion}{/if}</dd>
        </div>
        <div>
          <dt>Variants</dt>
          <dd data-part="variants">{variants}</dd>
        </div>
      </dl>
    </div>
  {/if}
</Frame>

<style>
  [data-part="inline"], [data-part="panel"] {
    color: var(--tt-muted);
    white-space: nowrap;
    letter-spacing: .875px;
  }

  [data-part="inline"] {
    display: grid;
    grid-template-columns: minmax(59px, max-content) minmax(35px, max-content) minmax(48px, max-content);
    gap: 4px;
    height: 15px;
    box-sizing: border-box;
    padding-top: 1px;
  }

  [data-part="inline"] [data-part="motion"] { letter-spacing: 1px; }

  [data-part="panel"] {
    box-sizing: border-box;
    min-width: 180px;
    border: 1px solid var(--tt-line);
    background: var(--tt-ink);
    padding: 4px;
    margin-bottom: 1px;
  }

  [data-part="tab"] {
    background: var(--tt-paper);
    color: var(--tt-ink);
    padding: 1px 2px;
    line-height: 11px;
  }

  dl { margin: 11px 0 0; }
  dl > div {
    position: relative;
    border: 1px solid var(--tt-line);
    padding: 9px 4px 6px;
  }
  dl > div + div { margin-top: 11px; }
  dl > div:last-child { margin-top: 10px; }

  dt {
    position: absolute;
    top: -8px;
    left: 4px;
    padding: 0 2px;
    line-height: 15px;
    height: 13px;
    background: var(--tt-ink);
  }
  dl > div:last-child dt { top: -7px; }
  dd { margin: 0; position: relative; top: 1px; }
</style>
