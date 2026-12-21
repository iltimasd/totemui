<script module lang="ts">
  import type { Regions, RootProps, Tone } from '../types.js'

  export type LabelReading = Readonly<{ text: string; tone: Tone }>
  export type LabelOM = { rule?: boolean; id?: string | false }
  export type LabelProps = RootProps & Regions<LabelReading> & {
    text: string
    tone?: Tone
    om?: false | LabelOM
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'

  let { text, tone = 'paper', om, ...rest }: LabelProps = $props()
  const reading: LabelReading = $derived({ text, tone })
</script>

<Frame {...rest} family="Label" {reading}>
  <span class="label" style:color={`var(--tt-${tone})`}>
    {#if om && om.rule}
      <span data-part="rule" aria-hidden="true"></span>
    {/if}
    {#if om && typeof om.id === 'string'}
      <span data-part="id">{om.id}</span>
    {/if}
    <span data-part="text">{text}</span>
  </span>
</Frame>

<style>
  .label {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    white-space: nowrap;
    position: relative;
    top: 1px;
  }

  /* Center the quarter-pixel tracking adjustment within the 11px glyph cells. */
  [data-part="text"] {
    letter-spacing: var(--tt-label-tracking, 0.75px);
    position: relative;
    inset-inline-start: 0.125px;
  }

  [data-part="rule"] {
    position: relative;
    top: -1px;
    flex: none;
    width: 2px;
    height: 13px;
    background: currentColor;
  }

  [data-part="id"] {
    color: var(--tt-muted);
  }
</style>
