<script lang="ts">
  import { highlight } from './highlight.js'

  let { code, lang = '' }: { code: string; lang?: string } = $props()
  const tokens = $derived(highlight(code, lang))
</script>

<pre data-lang={lang || undefined}><code>{#each tokens as token, i (i)}<span class={token.type}>{token.text}</span>{/each}</code></pre>

<style>
  pre {
    box-sizing: border-box;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    margin: 1rem 0 1.5rem;
    padding: 12px 14px;
    overflow-x: auto;
    border: 1px solid var(--tt-line);
    background: var(--tt-panel);
    font: 13px/1.5 var(--tt-font);
    color: var(--tt-paper);
    -webkit-font-smoothing: none;
  }
  code { font: inherit; }
  .keyword, .command { color: var(--tt-pink); }
  .string { color: var(--tt-green); }
  .comment { color: var(--tt-muted); }
  .tag, .component { color: var(--tt-blue); }
  .attr, .flag { color: var(--tt-red); }
  .number { color: var(--tt-red); }
  .punct { color: var(--tt-muted); }
  .ident, .plain { color: var(--tt-paper); }
</style>
