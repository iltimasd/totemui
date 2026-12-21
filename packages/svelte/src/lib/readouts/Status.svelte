<script module lang="ts">
  import type { Part, Regions, RootProps } from '../types.js'
  import type { ChipReading } from './Chip.svelte'

  export type StatusReading = Readonly<{
    items: readonly Pick<ChipReading, 'label' | 'value'>[]
    treatment: ChipReading['treatment']
  }>
  export type StatusOM = {
    footer?: Part<StatusReading, { rate: string | number; depth: string | number }>
  }
  export type StatusProps = RootProps & Regions<StatusReading> & {
    items: StatusReading['items']
    treatment?: StatusReading['treatment']
    om?: false | StatusOM
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import Chip from './Chip.svelte'

  let { items, treatment = 'inverse', om, ...rest }: StatusProps = $props()
  const reading: StatusReading = $derived({ items, treatment })
  const footer = $derived(om && om.footer)
</script>

<Frame {...rest} family="Status" {reading}>
  <div class="status">
    <div data-part="parameters">
      {#each items as { label, value }}
        <Chip {label} {value} {treatment} />
      {/each}
    </div>
    {#if footer}
      <div data-part="footer">
        {#if typeof footer === 'function'}
          {@render footer(reading)}
        {:else}
          <span data-part="rate">RATE:{footer.rate}</span>
          <span data-part="depth">DEPTH:{footer.depth}</span>
        {/if}
      </div>
    {/if}
  </div>
</Frame>

<style>
  .status {
    min-width: 144px;
  }

  [data-part="parameters"] {
    display: grid;
    gap: 2px;
  }

  [data-part="footer"] {
    display: grid;
    gap: 1px;
    margin-top: 4px;
    border-top: 1px solid var(--tt-line);
    letter-spacing: .875px;
    padding-block: 5px 2px;
  }

  [data-part="rate"] { color: var(--tt-green); }
  [data-part="depth"] { color: var(--tt-muted); }
</style>
