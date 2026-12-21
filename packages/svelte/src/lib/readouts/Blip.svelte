<script module lang="ts">
  import type { Regions, RootProps, Tone } from '../types.js'

  const tones = {
    tick: 'blue',
    chevron: 'pink',
    cross: 'pink',
    plus: 'green',
    dot: 'red',
    diamond: 'green'
  } as const

  export type BlipKind = keyof typeof tones
  export type BlipReading = Readonly<{ kind: BlipKind; tone: Tone }>
  export type BlipOM = Record<string, never>
  export type BlipProps = RootProps & Regions<BlipReading> & {
    kind: BlipKind
    tone?: Tone
    om?: false | BlipOM
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import Marker from './Marker.svelte'

  let { kind, tone, om: _om, ...rest }: BlipProps = $props()
  const reading: BlipReading = $derived({ kind, tone: tone ?? tones[kind] })
</script>

<Frame {...rest} family="Blip" {reading}>
  {#if kind === 'tick' || kind === 'chevron'}
    <span aria-hidden="true" data-kind={kind} style:background-color="var(--tt-{reading.tone})"></span>
  {:else}
    <Marker shape={kind} tone={reading.tone} />
  {/if}
</Frame>

<style>
  [data-kind="tick"] { width: 1px; height: 7px; }
  [data-kind="chevron"] { width: 8px; height: 6px; }
</style>
