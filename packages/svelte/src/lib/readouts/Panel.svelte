<script module lang="ts">
  import type { Snippet } from 'svelte'
  import type { Region, Regions, RootProps } from '../types.js'

  export type PanelReading = Readonly<{
    title: string
    titleStyle: 'tab' | 'caption'
  }>
  export type PanelOM = {
    content?: boolean | Region<PanelReading>
  }
  export type PanelProps = RootProps & Regions<PanelReading> & {
    title: string
    titleStyle?: PanelReading['titleStyle']
    children?: Snippet
    om?: false | PanelOM
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'

  let { title, titleStyle = 'tab', children, om, ...rest }: PanelProps = $props()
  const reading: PanelReading = $derived({ title, titleStyle })
  const content = $derived(om && om.content)
</script>

<Frame {...rest} family="Panel" {reading} data-title-style={titleStyle}>
  <div class="panel">
    <span data-part="title" class:tab={titleStyle === 'tab'}>{title}</span>
    {#if typeof content === 'function'}
      <div data-part="content">{@render content(reading)}</div>
    {:else if content !== false && children}
      <div data-part="content">{@render children()}</div>
    {/if}
  </div>
</Frame>

<style>
  .panel {
    display: grid;
    justify-items: start;
    align-content: start;
    box-sizing: border-box;
    min-width: 128px;
    min-height: 56px;
    border: 1px solid var(--tt-line);
    background: var(--tt-ink);
    padding: 1px;
  }

  [data-part="title"] {
    white-space: pre;
    line-height: 11px;
    letter-spacing: .875px;
    padding-block: 1px;
    color: var(--tt-muted);
  }

  .tab {
    padding-inline: 2px;
    background: var(--tt-paper);
    color: var(--tt-ink);
  }

  [data-part="content"] {
    margin: 4px 2px 2px;
  }
</style>
