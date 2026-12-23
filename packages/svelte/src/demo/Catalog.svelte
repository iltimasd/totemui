<script lang="ts">
  import Fps from './Fps.svelte'
  import { clock } from './motion.svelte.js'
  import { tick } from 'svelte'
  import { Button, Label, Marker, Value } from '@totemui/svelte'
  import Recipes from './Recipes.svelte'
  import ParallaxTrial from './ParallaxTrial.svelte'
  import HelperSpecimens from './HelperSpecimens.svelte'
  import ReadoutSpecimens from './ReadoutSpecimens.svelte'
  import SignalSpecimens from './SignalSpecimens.svelte'
  import { catalog, entryHref, helpers, parseCatalogHash, readouts, signals } from './registry.js'
  import { SharedCatalog } from './shared.svelte.js'

  const shared = new SharedCatalog()
  let route = $state(parseCatalogHash(typeof location === 'undefined' ? '' : location.hash))
  let zoom = $state(1)
  let resetCount = $state(0)
  let localReset = $state<Record<string, number>>(Object.fromEntries([...catalog, ...helpers].map(entry => [entry.id, 0])))
  let indexOpen = $state(false)
  let nav: HTMLElement | undefined

  function sync() {
    route = parseCatalogHash(location.hash)
    zoom = 1
  }

  function reset() {
    clock.fps = 15
    shared.resetAll()
    resetCount++
    zoom = 1
  }

  function resetOne(id: string) {
    shared.resetLinked(id)
    localReset[id] = (localReset[id] ?? 0) + 1
  }

  async function reveal() {
    if (!location.hash || location.hash === '#catalog') return
    if (route.view !== 'catalog') {
      if (route.anchor) {
        await tick()
        document.getElementById(route.anchor)?.scrollIntoView({ block: 'start' })
      }
      return
    }
    await tick()
    document.getElementById('component-' + route.id)?.scrollIntoView({ block: 'start', behavior: 'auto' })
  }

  function onNavKey(event: KeyboardEvent) {
    if (!nav) return
    const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>('a[data-catalog-entry], a[data-catalog-recipes]'))
    const index = links.indexOf(document.activeElement as HTMLAnchorElement)
    if (index < 0) return
    let next = index
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = Math.min(links.length - 1, index + 1)
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = Math.max(0, index - 1)
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = links.length - 1
    else return
    event.preventDefault()
    links[next].focus()
    links[next].scrollIntoView({ block: 'nearest' })
  }

  $effect(() => {
    const onHash = () => {
      sync()
      void reveal()
    }
    addEventListener('hashchange', onHash)
    addEventListener('popstate', onHash)
    void reveal()
    return () => {
      removeEventListener('hashchange', onHash)
      removeEventListener('popstate', onHash)
    }
  })
</script>

<main>
  <header>
    <h1><a href="/" aria-label="TOTEMui home"><Value value="TOTEMui" /></a></h1>
    <div class="legend" aria-hidden="true">
      <Marker shape="cross" tone="blue" /><Marker shape="rise" tone="green" />
      <Marker shape="diamond" tone="red" /><Marker shape="outline" />
    </div>
    <div class="views">
      <a href="#component/btn" class={{ current: route.view === 'catalog' }}>CATALOG</a>
      <a href="#recipes" data-catalog-recipes class={{ current: route.view === 'recipes' }}>RECIPES</a>
      <a href="#parallax" class={{ current: route.view === 'parallax' }}>PARALLAX</a>
      <a href="https://www.figma.com/design/tuosG9NRmJjFBGFJ4oTAMQ" rel="noopener">FIGMA</a>
      <a href="https://github.com/iltimasd/totemui" rel="noopener">GITHUB</a>
    </div>
    {#if route.view === 'catalog'}
      <Button class="zoom" action={zoom + '×'} aria-label="Preview magnification" onclick={() => zoom = 3 - zoom} />
    {/if}
    <Fps label="Catalog motion FPS" />
    <Button class="reset" action="RESET" aria-label="Reset catalog" onclick={reset} />
  </header>

  <div class="layout">
    <nav class={['index', { open: indexOpen }]} bind:this={nav} aria-label="Catalog">
      <Button class="index-toggle" action={indexOpen ? 'INDEX −' : 'INDEX +'} aria-expanded={indexOpen}
        aria-label="Catalog index" onclick={() => indexOpen = !indexOpen} />
      <p class="group">SIGNALS <span>{signals.length}</span></p>
      {#each signals as item (item.id)}
        <a
          href={entryHref(item.id)}
          data-catalog-entry={item.id}
          data-catalog-stream={item.stream}
          data-catalog-export={item.exportName}
          aria-current={route.view === 'catalog' && route.id === item.id ? 'page' : undefined}
          onkeydown={onNavKey}
        >
          <span>{item.name}</span>
          <span class="code">{item.code}</span>
        </a>
      {/each}
      <p class="group">READOUTS <span>{readouts.length}</span></p>
      {#each readouts as item (item.id)}
        <a
          href={entryHref(item.id)}
          data-catalog-entry={item.id}
          data-catalog-stream={item.stream}
          data-catalog-export={item.exportName}
          aria-current={route.view === 'catalog' && route.id === item.id ? 'page' : undefined}
          onkeydown={onNavKey}
        >
          <span>{item.name}</span>
          <span class="code">{item.code}</span>
        </a>
      {/each}
      <p class="group">HELPERS <span>{helpers.length}</span></p>
      {#each helpers as item (item.id)}
        <a
          href={entryHref(item.id)}
          data-catalog-entry={item.id}
          data-catalog-stream={item.stream}
          data-catalog-export={item.exportName}
          aria-current={route.view === 'catalog' && route.id === item.id ? 'page' : undefined}
          onkeydown={onNavKey}
        >
          <span>{item.name}</span>
          <span class="code">{item.code}</span>
        </a>
      {/each}
      <p class="group">COMPOSITIONS</p>
      <a href="#recipes" data-catalog-recipes onkeydown={onNavKey}
        aria-current={route.view === 'recipes' ? 'page' : undefined}>Recipes</a>
      <a href="#parallax" onkeydown={onNavKey}
        aria-current={route.view === 'parallax' ? 'page' : undefined}>Parallax</a>
    </nav>

    <div class="stage">
      {#if route.view === 'parallax'}
        <ParallaxTrial />
      {:else if route.view === 'recipes'}
        <section class="focus" aria-label="Recipes">
          <div class="heading">
            <h2><Label text="RECIPES" tone="green" om={{ rule: true }} /></h2>
          </div>
          {#key resetCount}
            <Recipes {resetCount} anchor={route.anchor} />
          {/key}
        </section>
      {:else}
        {#key resetCount}
          <div class={['specimens', { enlarged: zoom === 2 }]}>
            <h2 class="stream"><Label text="SIGNALS" tone="blue" om={{ rule: true }} /></h2>
            <div class="catalog-grid">
              {#each signals as item (item.id)}
                <section
                  id={'component-' + item.id}
                  class="entry-block"
                  data-catalog-specimen={item.exportName}
                  data-catalog-span={item.span ?? 1}
                  aria-label={item.name}
                >
                  <div class="heading">
                    <h3>{item.name} <span class="code">{item.code}</span></h3>
                    <Button action="RESET" aria-label={'Reset ' + item.name} onclick={() => resetOne(item.id)} />
                  </div>
                  {#key localReset[item.id]}
                    <SignalSpecimens family={item.exportName} {shared} />
                  {/key}
                </section>
              {/each}
            </div>
            <h2 class="stream"><Label text="READOUTS" tone="green" om={{ rule: true }} /></h2>
            <div class="catalog-grid">
              {#each readouts as item (item.id)}
                <section
                  id={'component-' + item.id}
                  class="entry-block"
                  data-catalog-specimen={item.exportName}
                  data-catalog-span={item.span ?? 1}
                  aria-label={item.name}
                >
                  <div class="heading">
                    <h3>{item.name} <span class="code">{item.code}</span></h3>
                    <Button action="RESET" aria-label={'Reset ' + item.name} onclick={() => resetOne(item.id)} />
                  </div>
                  {#key localReset[item.id]}
                    <ReadoutSpecimens family={item.exportName} {shared} />
                  {/key}
                </section>
              {/each}
            </div>
            <h2 class="stream"><Label text="HELPERS" tone="pink" om={{ rule: true }} /></h2>
            <div class="catalog-grid">
              {#each helpers as item (item.id)}
                <section
                  id={'component-' + item.id}
                  class="entry-block"
                  data-catalog-specimen={item.exportName}
                  data-catalog-span={item.span ?? 1}
                  aria-label={item.name}
                >
                  <div class="heading">
                    <h3>{item.name} <span class="code">{item.code}</span></h3>
                    <Button action="RESET" aria-label={'Reset ' + item.name} onclick={() => resetOne(item.id)} />
                  </div>
                  {#key localReset[item.id]}
                    <HelperSpecimens family={item.exportName} />
                  {/key}
                </section>
              {/each}
            </div>
          </div>
        {/key}
      {/if}
    </div>
  </div>
</main>

<style>
  :global(body) { margin: 0; background: var(--tt-ink); color: var(--tt-paper); }
  main {
    max-width: 1120px;
    margin-inline: auto;
    padding: 12px;
    font: 11px/13px var(--tt-font);
    letter-spacing: 1px;
    -webkit-font-smoothing: none;
    text-rendering: geometricPrecision;
  }
  header, .legend, .views, .heading {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  header { gap: 12px; margin-bottom: 16px; flex-wrap: wrap; }
  h1, h2, h3, p { margin: 0; font: inherit; }
  h1 a { text-decoration: none; }
  h1 { text-transform: none; zoom: 2; }
  header :global(.reset) { margin-inline-start: auto; }
  .views a, .index a {
    color: inherit;
    text-decoration: none;
  }
  .views a:focus-visible, .index a:focus-visible, .index :global(.index-toggle:focus-visible) {
    outline: 1px solid var(--tt-blue);
    outline-offset: 2px;
  }
  .views a.current, .index a[aria-current="page"] { color: var(--tt-blue); }
  .layout {
    display: grid;
    grid-template-columns: 188px minmax(0, 1fr);
    gap: 20px 28px;
    align-items: start;
  }
  .index { display: grid; gap: 1px; min-width: 0; }
  .index :global(.index-toggle) { display: none; justify-self: start; }
  .group {
    display: flex;
    justify-content: space-between;
    margin: 10px 0 3px;
    color: var(--tt-muted);
  }
  .index a {
    display: flex;
    justify-content: space-between;
    gap: 8px;
    padding: 1px 0;
  }
  .code { color: var(--tt-muted); }
  .stage { min-width: 0; }
  .stream { margin: 6px 0 4px; }
  .specimens { container-type: inline-size; }
  .catalog-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr));
    gap: 0;
    background: var(--tt-ink);
    margin: 0 0 8px;
    border-top: 1px solid var(--tt-line);
    border-left: 1px solid var(--tt-line);
  }
  .entry-block {
    min-width: 0;
    padding: 6px 8px 8px;
    background: var(--tt-ink);
    border-right: 1px solid var(--tt-line);
    border-bottom: 1px solid var(--tt-line);
    scroll-margin-top: 12px;
  }
  .entry-block[data-catalog-span="2"] { grid-column: span 2; }
  .entry-block[data-catalog-span="full"] { grid-column: 1 / -1; }
  .heading { margin-bottom: 8px; min-height: 24px; justify-content: space-between; gap: 8px; }
  .entry-block .heading {
    margin-bottom: 4px;
    min-height: 0;
    gap: 4px;
    flex-wrap: wrap;
    align-items: flex-start;
  }
  .entry-block .heading :global(button) { flex: none; }
  h3 { display: flex; align-items: baseline; gap: 8px; text-transform: uppercase; font: inherit; }
  .entry-block h3 {
    gap: 4px;
    min-width: max-content;
    max-width: 100%;
    flex: 0 1 auto;
    flex-wrap: nowrap;
    white-space: nowrap;
  }
  .entry-block h3 .code { flex: none; }
  .enlarged { zoom: 2; }
  @container (max-width: 439px) {
    .catalog-grid { grid-template-columns: minmax(0, 1fr); }
    .entry-block[data-catalog-span] { grid-column: auto; }
  }
  @media (min-width: 776px) {
    .index {
      position: sticky;
      top: 12px;
      max-height: calc(100vh - 24px);
      overflow-y: auto;
    }
  }
  @media (max-width: 775px) {
    .layout { grid-template-columns: 100%; gap: 16px; }
    .index :global(.index-toggle) { display: inline-flex; }
    .index:not(.open) .group,
    .index:not(.open) a { display: none; }
    .enlarged { zoom: 1; }
    header :global(.zoom) { display: none; }
    .entry-block { padding: 6px; }
  }
</style>
