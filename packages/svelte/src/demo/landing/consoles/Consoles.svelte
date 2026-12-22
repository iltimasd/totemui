<script lang="ts">
  import Intercept from './Intercept.svelte'
  import Sequencer from './Sequencer.svelte'
  import Traffic from './Traffic.svelte'
</script>

<div class="consoles" aria-label="Instruments" role="region">
  <Intercept />
  <Traffic />
  <Sequencer />
</div>

<style>
  .consoles {
    box-sizing: border-box;
    display: grid;
    gap: 18px;
    width: min(1240px, 100%);
    max-width: 100%;
    margin: 0 auto;
    padding: 12px 8px 56px;
    overflow-x: clip;
    color: var(--tt-paper);
    font: 13px/16px var(--tt-font);
  }

  .consoles :global(.console) {
    display: grid;
    gap: 2px;
    min-width: 0;
    max-width: 100%;
    overflow: hidden;
    scroll-margin-top: 8px;
  }
  .consoles :global(.masthead) { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 6px; }
  .consoles :global(.masthead h2) { flex: 1 1 auto; margin: 0; font: inherit; letter-spacing: .08em; }
  .consoles :global(.masthead h2 span) { color: var(--tt-ink); background: var(--tt-paper); padding: 0 2px; }

  .consoles :global(.console .deck) {
    display: flex; flex-wrap: wrap; gap: 1px;
    align-items: stretch; justify-items: stretch;
    min-width: 0; max-width: 100%;
  }
  .consoles :global(.console .deck > [data-totem="Panel"]) {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    width: 100%;
    max-width: 100%;
    min-width: 0;
    min-height: 0;
    box-sizing: border-box;
    overflow: hidden;
  }
  .consoles :global(.console .deck > [data-totem="Panel"] > [data-part="core"]) {
    display: grid;
    min-width: 0;
    min-height: 0;
    width: 100%;
    overflow: hidden;
  }
  .consoles :global(.console .deck > [data-totem="Panel"] .panel) {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
    width: 100%;
    height: 100%;
    min-width: 0;
    min-height: 0;
    box-sizing: border-box;
    overflow: hidden;
    align-content: stretch;
    justify-items: stretch;
  }
  .consoles :global(.console .deck > [data-totem="Panel"] [data-part="content"]) {
    display: flex;
    flex-direction: column;
    flex-wrap: nowrap;
    align-items: flex-start;
    align-content: flex-start;
    justify-content: flex-start;
    gap: 2px;
    min-width: 0;
    min-height: 0;
    width: 100%;
    max-width: 100%;
    margin: 2px 1px 1px;
    box-sizing: border-box;
    overflow: hidden;
  }
  .consoles :global(.console .deck > [data-totem="Panel"] [data-totem="Chip"] .chip),
  .consoles :global(.console [data-totem="Status"] [data-totem="Chip"] .chip) {
    min-width: 0; width: 100%; gap: 8px; justify-content: space-between;
  }
  .consoles :global(.console [data-totem="Chip"] [data-totem="Label"]),
  .consoles :global(.console [data-totem="Chip"] [data-totem="Value"]) {
    flex: none; white-space: nowrap;
  }
  .consoles :global(.console [data-totem="TriggerPad"] button) {
    width: max-content; min-width: 72px; padding: 0 4px;
  }
  .consoles :global(.console [data-totem="TriggerPad"] [data-part="face"]) {
    left: 5px; right: 5px; width: auto;
  }
  .consoles :global(.console [data-totem="TriggerPad"] [data-part="face"] span) {
    margin: 21px 4px 0; letter-spacing: 0; overflow: visible; text-overflow: clip;
  }
  .consoles :global(.console [data-totem="EventLanes"] [data-part="labels"]) {
    width: 44px; overflow: visible;
  }
  .consoles :global(.console [data-totem="Status"]) { width: 100%; max-width: 100%; }
  .consoles :global(.cx-strip) { min-width: max-content; }
  .consoles :global(.cx-strip [data-totem="Fader"]),
  .consoles :global(.cx-strip .fader) { width: max-content; min-width: max-content; }

  @media (min-width: 1200px) {
    .consoles :global(#console-intercept .deck),
    .consoles :global(#console-traffic .deck),
    .consoles :global(#console-sequencer .deck) {
      display: grid;
      align-items: stretch;
      justify-items: stretch;
      width: 100%;
    }
  }

  .consoles :global(.cx-row) {
    display: flex; flex-wrap: wrap; align-items: center; gap: 2px; max-width: 100%;
  }
  .consoles :global(.cx-row.cx-top) { align-items: flex-start; }
  .consoles :global(.cx-col) { display: grid; gap: 2px; align-content: start; width: 100%; max-width: 100%; }
  .consoles :global(.cx-strip) { display: grid; }
  .consoles :global(.cx-pads) {
    display: grid; grid-template-columns: repeat(2, max-content); gap: 1px;
  }
  .consoles :global(.cx-pads.five) {
    display: flex; flex-wrap: wrap; gap: 1px; width: 100%;
  }
</style>
