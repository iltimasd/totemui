<script module lang="ts">
  import type { Face, Part, Region, Regions, RootProps } from '../types.js'

  type Run = Readonly<{ text: string; highlight?: Face }>
  export type ChatOutputReading = Readonly<{
    runs: readonly Run[]
    highlight: 'marker' | 'ink' | 'off'
    size: 'reading' | 'compact'
  }>
  export type ChatOutputOM = {
    header?: Part<ChatOutputReading, string>
    time?: Part<ChatOutputReading, number>
    streaming?: boolean | Region<ChatOutputReading>
  }
  export type ChatOutputProps = RootProps & Regions<ChatOutputReading> & {
    runs: readonly Run[]
    highlight?: ChatOutputReading['highlight']
    size?: ChatOutputReading['size']
    om?: false | ChatOutputOM
  }

  // Keep the literal newlines for copying, even when a blank line spans two runs.
  function fragments(runs: readonly Run[]) {
    const parts: { text: string; face?: Face; blank: boolean }[] = []
    let afterBreak = false
    for (const run of runs) {
      for (const text of run.text.match(/[^\n]*\n|[^\n]+/g) ?? []) {
        const blank = afterBreak && (text === '\n' || text === '\r\n')
        parts.push({ text, face: run.highlight, blank })
        afterBreak = text.endsWith('\n')
      }
    }
    return parts
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import Live from './Live.svelte'
  import { durationText } from '../internal/timeline.js'

  let { runs, highlight = 'marker', size = 'reading', om, ...rest }: ChatOutputProps = $props()
  const reading: ChatOutputReading = $derived({ runs, highlight, size })
  const header = $derived(om && om.header)
  const time = $derived(om && om.time)
  const streaming = $derived(om && om.streaming)
  const parts = $derived(fragments(runs))
</script>

<Frame {...rest} family="ChatOutput" {reading} data-size={size} data-highlight={highlight}>
  <div class="chat" class:compact={size === 'compact'}>
    {#if header || (time !== false && time !== undefined)}
      <div class="row">
        {#if header}
          <div data-part="header">
            {#if typeof header === 'function'}
              {@render header(reading)}
            {:else}
              <span>{header}</span>
            {/if}
          </div>
        {/if}
        <div class="divider"></div>
        {#if time !== false && time !== undefined}
          <div data-part="time">
            {#if typeof time === 'function'}
              {@render time(reading)}
            {:else}
              <span>{durationText(time)}</span>
            {/if}
          </div>
        {/if}
      </div>
    {/if}
    <div data-part="response" aria-live="off">
      {#each parts as part}
        <span
          class:blank={part.blank}
          class:marker={!part.blank && part.face && highlight === 'marker'}
          class:ink={part.face && highlight === 'ink'}
          style:--face={part.face && `var(--tt-${part.face})`}
        >{part.text}</span>
      {/each}
    </div>
    {#if streaming}
      <div data-part="streaming">
        {#if typeof streaming === 'function'}
          {@render streaming(reading)}
        {:else}
          <Live state="live" />
        {/if}
      </div>
    {/if}
  </div>
</Frame>

<style>
  .chat {
    --space: 16px;
    --marker-height: 26px;
    display: flex;
    flex-direction: column;
    gap: var(--space);
    box-sizing: border-box;
    width: var(--tt-chat-width, 768px);
    padding: 16px;
  }

  .compact {
    --space: 8px;
    --marker-height: 13px;
    width: var(--tt-chat-width, 392px);
    padding: 12px;
  }

  .row {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 15px;
    white-space: nowrap;
  }

  [data-part="header"] { min-width: 0; }
  [data-part="header"] span {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    background: var(--tt-paper);
    color: var(--tt-ink);
    padding: 2px 4px;
    line-height: 11px;
  }

  .divider { flex: 1; height: 1px; background: var(--tt-line); }
  [data-part="time"] span { position: relative; top: 1px; color: var(--tt-muted); }
  [data-part="streaming"] { display: flex; }
  [data-part]:empty { display: none; }

  [data-part="response"] {
    font-size: 22px;
    line-height: 34px;
    letter-spacing: 0;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    user-select: text;
  }

  .compact [data-part="response"] {
    font-size: 11px;
    line-height: 18px;
  }

  .ink { color: var(--face); }
  .marker {
    color: var(--tt-ink);
    padding-block: 1px;
    background: linear-gradient(var(--face), var(--face)) center calc(50% - 1px) / 100% var(--marker-height) no-repeat;
  }

  .blank { display: block; line-height: var(--space); }
</style>
