<script lang="ts">
  import { Controls, FaceKeys, Header, Live, WheelSlot } from '@totemui/svelte'
  import Direction from './Direction.svelte'
  import Tracking from './Tracking.svelte'
  import Scanner from './Scanner.svelte'
  import Channel from './Channel.svelte'
  import { directions, keys } from './data.js'

  let slot = $state(3)
  const selected = $derived(directions[slot - 1])
</script>

<svelte:head><title>TOTEMUI / BOARD</title></svelte:head>

<main id="board">
  <header class="row">
    <h1>TOTEMUI  /  BOARD</h1>
    <div class="edition">
      <span>{'01   INSTRUMENT     /     FACE'}</span>
      {#each ['blue','green','red','pink'] as tone}
        <i style:background="var(--tt-{tone})"></i>
      {/each}
    </div>
  </header>
  <div class="rule"></div>
  <div class="row settings">
    <Header title="TOTEMUI" om={{keys:{keys}, status:'READY    /    RUN 04', readouts:{simulation:15, motion:14}}} />
    <Controls layout="inline" palette="GLACIER" motion="15 FPS" variants="PX 5" />
  </div>
  <div class="panels">
    <section aria-label="Idea wheel">
      <div class="row"><h2>{'01  IDEA WHEEL'}</h2><span>8 SLOTS</span></div>
      <div class="sample"><Direction bind:slot /></div>
    </section>
    <section aria-label="Scope">
      <div class="row"><h2>{'02  SCOPE'}</h2><span>5 TARGETS</span></div>
      <div class="sample"><Tracking angle={0} /></div>
    </section>
    <section class="history" aria-label="Scanner">
      <div class="row"><h2>{'03  SCANNER'}</h2><Live state="live" /></div>
      <div class="sample"><Scanner /></div>
    </section>
    <section class="signal" aria-label="Signal">
      <div class="row"><h2>{'04  SIGNAL'}</h2><span>CH 03</span></div>
      <div class="sample"><Channel /></div>
    </section>
  </div>
  <footer class="row">
    <FaceKeys title="TOTEMUI" {keys} />
    <div class="selection"><span>SELECTED</span><WheelSlot label={selected.label} /></div>
  </footer>
</main>

<style>
  @font-face {
    font-family: DotGothic16;
    src: url('./fonts/dotgothic16.woff2') format('woff2');
    font-display: swap;
  }
  @font-face {
    font-family: 'IBM Plex Mono';
    src: url('./fonts/ibm-plex-mono.woff2') format('woff2');
    font-display: swap;
  }
  :global(body) { margin: 0; background: var(--tt-ink); }
  main {
    box-sizing: border-box;
    width: 1248px;
    margin: auto;
    padding: 32px;
    display: grid;
    gap: 20px;
    color: var(--tt-muted);
    background: var(--tt-ink);
    font: 12px/16px 'IBM Plex Mono', monospace;
    letter-spacing: 1px;
    -webkit-font-smoothing: antialiased;
    text-rendering: geometricPrecision;
  }
  .row, .edition, .selection { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
  header { height: 58px; }
  h1, h2, span { margin: 0; white-space: pre; }
  h1 { font: 32px/40px DotGothic16, monospace; color: var(--tt-paper); }
  .edition { font-size: 14px; line-height: 20px; letter-spacing: 0; }
  i { width: 16px; height: 16px; }
  .rule { height: 1px; background: var(--tt-line); }
  .panels { display: grid; grid-template-columns: 540px 624px; gap: 20px; }
  section {
    background: var(--tt-panel);
    display: grid;
    align-content: center;
    row-gap: 12px;
    padding: 22px 16px;
  }
  section .row { height: 28px; }
  h2 { font: 16px/20px DotGothic16, monospace; color: var(--tt-ink); background: var(--tt-paper); padding: 2px 5px 2px 6px; }
  .signal { padding-block: 18px; }
  .sample { display: flex; justify-content: center; }
  .sample, .settings > :global([data-totem]), footer :global([data-totem="FaceKeys"]),
  .selection :global([data-totem="WheelSlot"]) { zoom: 2; }
  /* The board uses a 22 px text baseline and twice the master artwork size. */
  @font-face {
    font-family: 'Departure Mono Board';
    src: url('../../lib/fonts/DepartureMono-Regular.woff2') format('woff2');
    ascent-override: 82%;
    font-display: swap;
  }
  @media (min-width: 1248px) {
    main { --tt-font: 'Departure Mono Board', monospace; }
    main :global([data-part="status"]),
    main :global([data-totem="WheelSlot"] [data-part="label"]),
    main :global([data-totem="DataTag"] [data-part="title"]),
    main :global([data-part="frequency"]) { letter-spacing: 1px; }
    main :global([data-totem="DataTag"] [data-part="title"]) { padding-right: .875px; }
    main :global([data-totem="Header"] [data-part="readouts"]) { position: relative; left: .5px; }
    main :global([data-totem="Status"] [data-part="value"]) { padding-right: 1.5px; }
    main :global([data-part="pinned"]) { position: relative; left: -.5px; }
    .history :global([data-shape="tick"]) { margin-left: 1px; }
    .history :global([data-shape="dot"]) { margin: 1px 0 0 1px; }
  }
  @media (max-width: 1247px) {
    main { zoom: .5; }
  }
  @media (max-width: 623px) {
    main { width: 640px; padding: 8px; }
    .panels { grid-template-columns: 100%; }
    .row { flex-wrap: wrap; }
    header { height: auto; }
  }
</style>
