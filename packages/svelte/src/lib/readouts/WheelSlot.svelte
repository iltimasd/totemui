<script module lang="ts">
  import type { Regions, RootProps } from '../types.js'

  export type WheelSlotReading = Readonly<{
    label: string
    state: 'selected' | 'idle'
    edge: 'square' | 'notched'
    pinned: boolean
  }>
  export type WheelSlotOM = { pinned?: boolean }
  export type WheelSlotProps = RootProps & Regions<WheelSlotReading> & {
    label: string
    state?: WheelSlotReading['state']
    edge?: WheelSlotReading['edge']
    om?: false | WheelSlotOM
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'

  let { label, state = 'selected', edge = 'square', om, ...rest }: WheelSlotProps = $props()
  const pinned = $derived(!!(om && om.pinned))
  const reading: WheelSlotReading = $derived({ label, state, edge, pinned })
</script>

<Frame {...rest} family="WheelSlot" {reading} data-state={state} data-edge={edge}>
  <div class="slot" class:idle={state === 'idle'} class:notched={edge === 'notched'}>
    <span data-part="label">{label}</span>
    {#if pinned}<span data-part="pinned" role="img" aria-label="Pinned"></span>{/if}
  </div>
</Frame>

<style>
  .slot {
    position: relative;
    display: flex;
    align-items: flex-start;
    gap: 2px;
    box-sizing: border-box;
    height: 15px;
    padding: 0 2.5px 0 2px;
    background: var(--tt-paper);
    color: var(--tt-ink);
    line-height: 11px;
    letter-spacing: .875px;
    white-space: pre;
  }

  [data-part="label"] { position: relative; top: 1px; }

  .idle {
    padding: 0 1.5px 0 2px;
    border: 1px solid var(--tt-muted);
    background: var(--tt-ink);
    color: var(--tt-paper);
  }

  [data-part="pinned"] {
    width: 5px;
    height: 5px;
    background: var(--tt-pink);
  }

  .notched::after {
    content: '';
    position: absolute;
    top: 0;
    right: -4px;
    width: 2px;
    height: 2px;
    background: var(--tt-ink);
  }

  .idle.notched::after { top: -1px; right: -5px; }
</style>
