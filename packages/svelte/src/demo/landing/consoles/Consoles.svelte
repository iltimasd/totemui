<script lang="ts">
  import { Chip } from '@totemui/svelte'
  import Intercept from './Intercept.svelte'
  import Sequencer from './Sequencer.svelte'
  import Traffic from './Traffic.svelte'

  const jumps = [
    { id: 'console-intercept', code: '01', name: 'RF INTERCEPT' },
    { id: 'console-traffic', code: '02', name: 'SECTOR TRAFFIC' },
    { id: 'console-sequencer', code: '03', name: 'SEQUENCER' }
  ]

  function jump(id: string) {
    const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(id)?.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' })
  }
</script>

<div class="consoles" aria-labelledby="consoles-title" role="region">
  <div class="intro">
    <h2 id="consoles-title">CONSOLES</h2>
    <p>Three working instruments assembled only from the package. Every control drives the readouts beside it on the shared 15 FPS clock.</p>
    <nav aria-label="Consoles">
      {#each jumps as j (j.id)}
        <button class="jump" onclick={() => jump(j.id)} aria-label={'Jump to ' + j.name}>
          <Chip label={j.code} value={j.name} treatment="plain" />
        </button>
      {/each}
    </nav>
  </div>
  <Intercept />
  <Traffic />
  <Sequencer />
</div>

<style>
  .consoles {
    box-sizing: border-box;
    display: grid;
    gap: 24px;
    width: min(1240px, 100%);
    margin: 0 auto;
    padding: 24px 8px 64px;
    color: var(--tt-paper);
    font: 13px/16px var(--tt-font);
  }
  .intro { display: grid; gap: 8px; border-top: 1px solid var(--tt-line); padding-top: 16px; }
  h2, p { margin: 0; font: inherit; }
  h2 { letter-spacing: .08em; }
  p { color: var(--tt-muted); max-width: 64ch; }
  nav { display: flex; flex-wrap: wrap; gap: 4px; }
  .jump { all: unset; box-sizing: border-box; padding: 1px 2px; border: 1px solid var(--tt-line); cursor: pointer; }
  .jump:hover, .jump:focus-visible { outline: 1px solid var(--tt-blue); }

  .consoles :global(.console) { display: grid; gap: 4px; min-width: 0; scroll-margin-top: 8px; }
  .consoles :global(.masthead) { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; }
  .consoles :global(.masthead h2) { flex: 1 1 auto; margin: 0; font: inherit; letter-spacing: .08em; }
  .consoles :global(.masthead h2 span) { color: var(--tt-ink); background: var(--tt-paper); padding: 0 2px; }
  .consoles :global(.console .deck) { display: flex; flex-wrap: wrap; gap: 4px; align-items: stretch; min-width: 0; }
  .consoles :global(.console .deck > [data-totem="Panel"]) {
    display: grid; grid-template-rows: auto 1fr auto; grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: stretch; justify-items: stretch; max-width: 100%;
  }
  .consoles :global(.console .deck > [data-totem="Panel"] > [data-part="core"]) { display: grid; min-width: 0; align-items: stretch; }
  .consoles :global(.console .deck > [data-totem="Panel"] > [data-part="core"] > div > [data-part="content"]) {
    display: flex; flex-wrap: wrap; align-items: flex-start; gap: 4px; min-width: 0;
  }
  @media (min-width: 1200px) {
    .consoles :global(#console-intercept .deck), .consoles :global(#console-sequencer .deck) { display: grid; }
  }
  @media (min-width: 1280px) {
    .consoles :global(#console-traffic .deck) { display: grid; }
  }
  .consoles :global(.cx-row) { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; }
  .consoles :global(.cx-row.cx-top) { align-items: flex-start; }
  .consoles :global(.cx-col) { display: grid; gap: 2px; align-content: start; }
  .consoles :global(.cx-strip) { display: grid; }
  .consoles :global(.cx-pads) { display: grid; grid-template-columns: repeat(2, max-content); gap: 2px; }
  .consoles :global(.cx-pads.five) { display: flex; flex-wrap: wrap; }
</style>
