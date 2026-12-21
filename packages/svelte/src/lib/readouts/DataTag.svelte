<script module lang="ts">
  import type { Region, Regions, RootProps } from '../types.js'

  export type DataTagReading = Readonly<{
    title: string
    value: string | number | undefined
    state: 'selected' | 'idle' | 'pinned'
  }>
  export type DataTagOM = {
    value?: boolean | Region<DataTagReading>
    leader?: boolean
  }
  export type DataTagProps = RootProps & Regions<DataTagReading> & {
    title: string
    value?: string | number
    state?: DataTagReading['state']
    om?: false | DataTagOM
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'

  let { title, value, state = 'selected', om, ...rest }: DataTagProps = $props()
  const reading: DataTagReading = $derived({ title, value, state })
  const detail = $derived(om && om.value)
</script>

<Frame {...rest} family="DataTag" {reading} data-state={state}>
  <div class="tag" class:selected={state === 'selected'} class:pinned={state === 'pinned'}>
    {#if om !== false && om?.leader !== false}
      <span data-part="leader" aria-hidden="true"></span>
    {/if}
    <div class="content">
      <span data-part="title">{title}</span>
      {#if typeof detail === 'function'}
        <div data-part="value">{@render detail(reading)}</div>
      {:else if detail !== false && value !== undefined}
        <span data-part="value">{value}</span>
      {/if}
    </div>
  </div>
</Frame>

<style>
  .tag {
    display: flex;
    padding-right: 1px;
    line-height: 11px;
  }

  [data-part="leader"] {
    width: 1px;
    margin: 0 6px 0 9px;
    background: var(--tt-muted);
  }

  .content {
    display: grid;
    justify-items: start;
  }

  [data-part="title"] {
    letter-spacing: 0.875px;
    padding: 1px 1.875px 1px 2px;
    white-space: pre;
    border: 1px solid var(--tt-muted);
    background: var(--tt-ink);
  }

  .selected { padding-right: 3px; }
  .selected [data-part="title"] {
    border: none;
    color: var(--tt-ink);
    background: var(--tt-paper);
  }

  .pinned [data-part="title"] {
    color: var(--tt-pink);
    border-color: currentColor;
  }

  span[data-part="value"] {
    padding-block: 1px;
    white-space: pre;
  }
</style>
