<script module lang="ts">
  import type { Face, Regions, RootProps } from '../types.js'

  export type FaceKeysReading = Readonly<{
    keys: readonly Readonly<{ key: string; action: string; face: Face }>[]
    layout: 'legend' | 'keys' | 'inline'
    title?: string
  }>
  export type FaceKeysOM = Record<string, never>
  export type FaceKeysProps = RootProps & Regions<FaceKeysReading> & {
    keys: FaceKeysReading['keys']
    layout?: FaceKeysReading['layout']
    title?: string
    om?: false | FaceKeysOM
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import Keycap from '../internal/Keycap.svelte'

  let { keys, layout = 'legend', title, om: _om, ...rest }: FaceKeysProps = $props()
  const reading: FaceKeysReading = $derived({ keys, layout, title })
  const legend = $derived(keys.map(({ key, action }) => `${key} ${action}`).join(' · '))
</script>

<Frame {...rest} family="FaceKeys" {reading} data-layout={layout}>
  <div class:expanded={layout === 'legend'}>
    <div class="row">
      {#if layout === 'legend' && title}
        <span data-part="title">{title}</span>
      {/if}
      <div data-part="keys" class:shifted={layout !== 'keys'} role="group"
        aria-label={layout === 'legend' ? undefined : legend} aria-hidden={layout === 'legend'}>
        {#each keys as { key, face }}
          <Keycap text={key} {face} />
        {/each}
      </div>
    </div>
    {#if layout === 'legend' && legend}
      <div data-part="legend">{legend}</div>
    {/if}
  </div>
</Frame>

<style>
  .expanded { width: 274px; }
  .row { display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
  [data-part="keys"] { display: flex; flex-wrap: wrap; }
  .shifted { --tt-key-offset: -1px; }

  [data-part="title"] {
    background: var(--tt-paper);
    color: var(--tt-ink);
    letter-spacing: 0.875px;
    padding: 0 2.5px 1px 2px;
    overflow-wrap: anywhere;
  }

  [data-part="legend"] {
    margin-top: 6px;
    letter-spacing: 0.88px;
    color: var(--tt-muted);
    line-height: 15px;
    overflow-wrap: anywhere;
  }
</style>
