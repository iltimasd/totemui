<script lang="ts" generics="R">
  import type { Snippet } from 'svelte'
  import type { Regions, RootProps } from '../types.js'

  type Props = RootProps & Regions<R> & {
    family: string
    reading: R
    children: Snippet
  }

  let { family, reading, children, above, leading, trailing, below, ...attributes }: Props = $props()
</script>

<div {...attributes} data-totem={family}>
  {#if above}<div data-part="above">{@render above(reading)}</div>{/if}
  {#if leading}<div data-part="leading">{@render leading(reading)}</div>{/if}
  <div data-part="core">{@render children()}</div>
  {#if trailing}<div data-part="trailing">{@render trailing(reading)}</div>{/if}
  {#if below}<div data-part="below">{@render below(reading)}</div>{/if}
</div>

<style>
  [data-totem] {
    display: inline-grid;
    vertical-align: middle;
    grid-template-areas:
      "above above above"
      "leading core trailing"
      "below below below";
    grid-template-columns: auto max-content auto;
    align-items: center;
    justify-items: start;
    color: var(--tt-paper);
    font: 400 11px/13px var(--tt-font);
    font-synthesis: none;
    -webkit-font-smoothing: none;
    text-rendering: geometricPrecision;
    letter-spacing: 1px;
  }

  [data-part="core"] { grid-area: core; display: flex; align-items: center; }
  [data-part="above"] { grid-area: above; margin-bottom: var(--tt-gap); }
  [data-part="below"] { grid-area: below; margin-top: var(--tt-gap); }
  [data-part="leading"] { grid-area: leading; margin-inline-end: var(--tt-gap); }
  [data-part="trailing"] { grid-area: trailing; margin-inline-start: var(--tt-gap); }
  [data-part]:empty { display: none; }
</style>
