<script module lang="ts">
  import type { Owned, Part, Regions, RootProps } from '../types.js'
  import type { ValueProps } from './Value.svelte'

  export type CounterReading = Readonly<{
    current: number
    total: number
    remaining: number
    layout: 'inline' | 'stacked'
  }>
  export type CounterOM = {
    remaining?: Part<CounterReading, Owned<ValueProps, 'value'>>
  }
  export type CounterProps = RootProps & Regions<CounterReading> & {
    current: number
    total: number
    layout?: CounterReading['layout']
    format?: (value: number) => string
    om?: false | CounterOM
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import Value from './Value.svelte'

  let { current, total, layout = 'inline', format = String, om, ...rest }: CounterProps = $props()
  const remaining = $derived(total - current)
  const reading: CounterReading = $derived({ current, total, remaining, layout })
  const detail = $derived(om && om.remaining)
  const options = $derived(typeof detail === 'object' ? detail : {})
</script>

<Frame {...rest} family="Counter" {reading} data-layout={layout}>
  <div class="counter" class:stacked={layout === 'stacked'}>
    <div data-part="count">
      <Value treatment="plain" value={format(current)} />
      <div data-part="total">
        <span>/</span>
        <Value treatment="plain" value={format(total)} />
      </div>
    </div>
    {#if detail}
      <div data-part="remaining">
        {#if typeof detail === 'function'}
          {@render detail(reading)}
        {:else}
          <Value {...options} treatment={options.treatment ?? 'plain'} value={remaining}
            format={options.format ?? (() => format(remaining))} />
          <span>REMAINING</span>
        {/if}
      </div>
    {/if}
  </div>
</Frame>

<style>
  .counter, [data-part] {
    display: flex;
    align-items: center;
    gap: 2px;
  }

  .counter { gap: 12px; }
  [data-part="remaining"] { gap: 4px; }
  [data-part="remaining"]:empty { display: none; }

  .stacked {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }

  .stacked [data-part="count"] {
    flex-direction: column;
    align-items: flex-end;
    gap: 0;
  }

  .stacked [data-part="remaining"] { padding-bottom: 1px; }

  span {
    position: relative;
    top: 1px;
    color: var(--tt-muted);
  }
</style>
