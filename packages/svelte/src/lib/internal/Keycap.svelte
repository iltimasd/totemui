<script lang="ts">
  import type { Face } from '../types.js'

  let { text, face }: { text: string; face?: Face } = $props()
</script>

<kbd data-part="key" data-face={face} style:background={`var(--tt-${face ?? 'paper'})`}>{text}</kbd>

<style>
  kbd {
    flex: none;
    font: inherit;
    white-space: pre;
    color: var(--tt-ink);
    padding: 5px calc(7px - var(--tt-key-offset, 0px)) 4px calc(7px + var(--tt-key-offset, 0px));
  }
</style>
