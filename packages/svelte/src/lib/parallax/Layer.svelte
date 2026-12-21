<script module lang="ts">
  import type { Snippet } from 'svelte'

  export type LayerProps = {
    d?: number
    interactive?: boolean
    children: Snippet
  }
</script>

<script lang="ts">
  import { clampDepth, getParallax } from '../parallax.svelte.js'

  let { d = 0, interactive = false, children }: LayerProps = $props()
  const parallax = getParallax()

  function bindLayer(node: HTMLDivElement) {
    if (!parallax) return
    return {
      destroy: parallax.register({
        node,
        depth: () => clampDepth(d),
        x: 0,
        y: 0
      })
    }
  }
</script>

{#if parallax}
  {#if interactive}
    <div
      data-parallax-layer
      data-interactive="true"
      style="transform: translate(0px, 0px)"
      use:bindLayer
    >
      {@render children()}
    </div>
  {:else}
    <div
      data-parallax-layer
      aria-hidden="true"
      style="transform: translate(0px, 0px)"
      use:bindLayer
    >
      {@render children()}
    </div>
  {/if}
{:else}
  {@render children()}
{/if}

<style>
  [data-parallax-layer]:not([data-interactive]) {
    pointer-events: none;
  }
</style>
