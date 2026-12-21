<script module lang="ts">
  import type { Part, Regions, RootProps } from '../types.js'
  import type { LabelProps } from './Label.svelte'

  export type Treatment = 'inverse' | 'plain' | 'accent'
  export type ValueReading = Readonly<{
    value: number | string
    text: string
    treatment: Treatment
  }>
  type Caption = string | Part<ValueReading, LabelProps>
  export type ValueOM = { prefix?: Caption; unit?: Caption }
  export type ValueProps = RootProps & Regions<ValueReading> & {
    value: number | string
    format?: (value: number | string) => string
    treatment?: Treatment
    om?: false | ValueOM
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import Label from './Label.svelte'

  let { value, format, treatment = 'inverse', om, ...rest }: ValueProps = $props()
  const text = $derived(format ? format(value) : String(value))
  const reading: ValueReading = $derived({ value, text, treatment })
</script>

{#snippet caption(name: keyof ValueOM, part: Caption | undefined)}
  {#if part !== false && part !== undefined}
    <div class="caption" data-part={name}>
      {#if typeof part === 'function'}
        {@render part(reading)}
      {:else if typeof part === 'string'}
        <Label text={part} tone="muted" />
      {:else}
        <Label {...part} tone={part.tone ?? 'muted'} />
      {/if}
    </div>
  {/if}
{/snippet}

<Frame {...rest} family="Value" {reading}>
  <div class="value">
    {@render caption('prefix', om && om.prefix)}
    <span data-part="value" data-treatment={treatment}>{text}</span>
    {@render caption('unit', om && om.unit)}
  </div>
</Frame>

<style>
  .value {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    --tt-label-tracking: 1px;
  }

  .caption {
    display: flex;
    padding-bottom: 2px;
  }

  .caption:empty {
    display: none;
  }

  [data-part="value"] {
    padding: 1px 2px;
    line-height: 11px;
    white-space: pre;
    color: var(--tt-paper);
  }

  [data-treatment="inverse"] {
    background: var(--tt-paper);
    color: var(--tt-ink);
  }

  [data-treatment="accent"] {
    color: var(--tt-blue);
  }
</style>
