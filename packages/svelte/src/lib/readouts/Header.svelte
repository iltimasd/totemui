<script module lang="ts">
  import type { Owned, Part, Regions, RootProps } from '../types.js'
  import type { FaceKeysProps } from './FaceKeys.svelte'

  export type HeaderReading = Readonly<{
    title: string
    treatment: 'inverse' | 'plain'
  }>
  export type HeaderOM = {
    keys?: Part<HeaderReading, Owned<FaceKeysProps, 'layout'>>
    status?: Part<HeaderReading, string>
    readouts?: Part<HeaderReading, {
      simulation: string | number
      motion: string | number
    }>
  }
  export type HeaderProps = RootProps & Regions<HeaderReading> & {
    title: string
    treatment?: HeaderReading['treatment']
    om?: false | HeaderOM
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import FaceKeys from './FaceKeys.svelte'

  let { title, treatment = 'inverse', om, ...rest }: HeaderProps = $props()
  const reading: HeaderReading = $derived({ title, treatment })
  const keys = $derived(om && om.keys)
  const status = $derived(om && om.status)
  const readouts = $derived(om && om.readouts)
</script>

<Frame {...rest} family="Header" {reading} data-treatment={treatment}>
  <div class="header">
    <div>
      <div class="row">
        <span data-part="title" class:inverse={treatment === 'inverse'}>{title}</span>
        {#if keys}
          <div data-part="keys">
            {#if typeof keys === 'function'}
              {@render keys(reading)}
            {:else}
              <FaceKeys {...keys} layout="keys" />
            {/if}
          </div>
        {/if}
      </div>
      {#if status !== false && status !== undefined}
        <div data-part="status">
          {#if typeof status === 'function'}{@render status(reading)}{:else}{status}{/if}
        </div>
      {/if}
    </div>
    {#if readouts}
      <div data-part="readouts">
        {#if typeof readouts === 'function'}
          {@render readouts(reading)}
        {:else}
          <span data-part="simulation">{typeof readouts.simulation === 'number' ? `SIM ${readouts.simulation}` : readouts.simulation}</span>
          <span data-part="motion">{typeof readouts.motion === 'number' ? `MOT ${readouts.motion}` : readouts.motion}</span>
        {/if}
      </div>
    {/if}
  </div>
</Frame>

<style>
  .header {
    display: flex;
    align-items: start;
    justify-content: space-between;
    gap: var(--tt-gap);
    min-width: 216px;
    min-height: 48px;
  }

  [data-part="title"], [data-part="status"], [data-part="readouts"] { white-space: pre; }
  .row { display: flex; align-items: center; min-height: 22px; }
  [data-part="title"] { letter-spacing: .875px; padding: 1px 2.5px 0 2px; }
  .inverse { padding-block: 0 1px; background: var(--tt-paper); color: var(--tt-ink); }
  [data-part="keys"] { display: flex; --tt-key-offset: -1px; }
  [data-part="status"] { margin-top: 3px; letter-spacing: .875px; color: var(--tt-muted); }
  [data-part="readouts"] { padding-top: 1px; display: grid; justify-items: end; gap: 2px; }
  [data-part="simulation"] { color: var(--tt-green); }
  [data-part="motion"] { color: var(--tt-pink); }
</style>
