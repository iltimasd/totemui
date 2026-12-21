<script module lang="ts">
  import type { Face, Part, Regions, RootProps } from '../types.js'
  import type { LabelProps } from './Label.svelte'
  import cross from '../assets/b7081df71e62a84f.svg'
  import triangle from '../assets/13e50b63430479ad.svg'
  import circle from '../assets/52b0b5a77bfb806d.svg'
  import square from '../assets/053bec2b28402821.svg'

  const symbols = {
    blue: { src: cross, name: 'Cross' },
    green: { src: triangle, name: 'Triangle' },
    red: { src: circle, name: 'Circle' },
    pink: { src: square, name: 'Square' }
  }

  export type BindingReading = Readonly<{
    input: 'key' | 'chord' | 'gamepad' | 'midi'
    keys: readonly string[]
    face: Face
  }>
  export type BindingOM = {
    channel?: Part<BindingReading, string | LabelProps>
    action?: Part<BindingReading, string | LabelProps>
  }
  export type BindingProps = RootProps & Regions<BindingReading> & {
    input: BindingReading['input']
    keys: readonly string[]
    face?: Face
    om?: false | BindingOM
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import Keycap from '../internal/Keycap.svelte'
  import Label from './Label.svelte'

  let { input, keys, face = 'blue', om, ...rest }: BindingProps = $props()
  const reading: BindingReading = $derived({ input, keys, face })
</script>

{#snippet caption(name: keyof BindingOM)}
  {@const part = om && om[name]}
  {#if part}
    <div class="caption" data-part={name}>
      {#if typeof part === 'function'}
        {@render part(reading)}
      {:else}
        <Label tone={name === 'channel' ? 'muted' : 'paper'} {...typeof part === 'string' ? { text: part } : part} />
      {/if}
    </div>
  {/if}
{/snippet}

<Frame {...rest} family="Binding" {reading} data-input={input} data-face={face}>
  <div class="binding">
    {@render caption('channel')}
    {#if input === 'gamepad'}
      <img src={symbols[face].src} width="22" height="22" alt={keys.join(' ') || symbols[face].name} />
    {:else if input === 'midi'}
      {#if keys.length}<Keycap text={keys.join(' ')} {face} />{/if}
    {:else}
      {#each keys as text, index}
        {#if input === 'chord' && index > 0}<span>+</span>{/if}
        <Keycap {text} face={input === 'chord' && index < keys.length - 1 ? undefined : face} />
      {/each}
    {/if}
    {@render caption('action')}
  </div>
</Frame>

<style>
  .binding {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    --tt-label-tracking: 1px;
  }

  .caption { display: flex; padding-bottom: 1px; }
  .caption:empty { display: none; }
  span { color: var(--tt-muted); padding-top: 1px; }
</style>
