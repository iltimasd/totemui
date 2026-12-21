<script module lang="ts">
  import type { Owned, Part, Regions, RootProps } from '../types.js'
  import type { ValueProps } from './Value.svelte'

  export type DeltaReading = Readonly<{
    baseline: number
    current: number
    difference: number
    layout: 'inline' | 'stacked'
  }>
  export type DeltaOM = {
    current?: Part<DeltaReading, Owned<ValueProps, 'value'>>
  }
  export type DeltaProps = RootProps & Regions<DeltaReading> & {
    baseline: number
    current: number
    layout?: DeltaReading['layout']
    format?: (value: number) => string
    om?: false | DeltaOM
  }

  // Round subtraction to the finer input precision, including scientific notation.
  function places(value: number) {
    const [digits, exponent = '0'] = String(value).split('e')
    return (digits.split('.')[1]?.length ?? 0) - Number(exponent)
  }

  function change(current: number, baseline: number) {
    const result = current - baseline
    if (!Number.isFinite(result)) throw new RangeError('Delta requires a finite difference')
    const precision = Math.max(0, places(current), places(baseline))
    return Number(precision <= 100 ? result.toFixed(precision) : result.toPrecision(15)) || 0
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import Value from './Value.svelte'
  import arrow from '../assets/b6cdd0bb104b5d99.svg'

  let { baseline, current, layout = 'inline', format = String, om, ...rest }: DeltaProps = $props()
  const difference = $derived(change(current, baseline))
  const reading: DeltaReading = $derived({ baseline, current, difference, layout })
  const detail = $derived(om && om.current)
  const options = $derived(typeof detail === 'object' ? detail : {})
  const signed = $derived.by(() => {
    const text = format(difference)
    if (difference > 0 && !text.startsWith('+')) return '+' + text
    if (difference < 0 && !/[-−]/.test(text)) return '-' + text
    return text
  })
</script>

<Frame {...rest} family="Delta" {reading} data-layout={layout}>
  <div class="delta" class:stacked={layout === 'stacked'}>
    <div data-part="comparison">
      <Value treatment="plain" value={format(baseline)} />
      {#if detail}
        <div data-part="current">
          <img src={arrow} width="9" height="7" alt="" />
          {#if typeof detail === 'function'}
            {@render detail(reading)}
          {:else}
            <Value {...options} treatment={options.treatment ?? 'plain'} value={current}
              format={options.format ?? (() => format(current))} />
          {/if}
        </div>
      {/if}
    </div>
    <div data-part="difference"><span>(</span><Value treatment="accent" value={signed} /><span>)</span></div>
  </div>
</Frame>

<style>
  .delta, [data-part] {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .stacked {
    flex-direction: column;
    align-items: flex-start;
    gap: 2px;
  }

  [data-part="difference"] {
    gap: 0;
    color: var(--tt-muted);
  }
  [data-part="difference"] > span { position: relative; top: 1px; }
</style>
