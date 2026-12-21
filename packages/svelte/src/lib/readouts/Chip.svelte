<script module lang="ts">
  import type { Regions, RootProps } from '../types.js'
  import type { Treatment } from './Value.svelte'

  export type ChipReading = Readonly<{
    label: string
    value: string | number
    treatment: Treatment
  }>
  export type ChipOM = Record<string, never>
  export type ChipProps = RootProps & Regions<ChipReading> & {
    label: string
    value: string | number
    treatment?: Treatment
    om?: false | ChipOM
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import Label from './Label.svelte'
  import Value from './Value.svelte'

  let { label, value, treatment = 'inverse', om: _om, ...rest }: ChipProps = $props()
  const reading: ChipReading = $derived({ label, value, treatment })
</script>

<Frame {...rest} family="Chip" {reading}>
  <div class="chip">
    <Label text={label} tone="muted" />
    <Value {value} {treatment} />
  </div>
</Frame>

<style>
  .chip {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    min-width: 144px;
    height: 15px;
    --tt-label-tracking: .75px;
  }

  .chip :global([data-totem="Value"]) {
    margin-top: 1px;
  }
</style>
