<script module lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import type { Owned, Part, Regions, RootProps } from '../types.js'
  import type { BindingProps } from '../readouts/Binding.svelte'
  import type { LabelProps } from '../readouts/Label.svelte'
  import type { TimeProps } from '../readouts/Time.svelte'
  import type { ValueProps } from '../readouts/Value.svelte'

  export type TransportCommand = 'back' | 'play' | 'pause' | 'stop' | 'forward'
  export type TransportReading = Readonly<{
    label: string
    playback: 'paused' | 'playing' | 'stopped'
    position: number
    duration: number
    fraction: number
    disabled: boolean
  }>
  type Clock = Owned<TimeProps, 'format' | 'value'>
  export type TransportOM = {
    status?: Part<TransportReading, Owned<LabelProps, 'text'>>
    clock?: Part<TransportReading, { position?: Clock; duration?: Clock }>
    speed?: number | Part<TransportReading, ValueProps>
    progress?: Part<TransportReading, Owned<ValueProps, 'value'>>
    binding?: Part<TransportReading, BindingProps>
  }
  type Native = Omit<HTMLAttributes<HTMLDivElement>, keyof RootProps | 'children' | 'role'>
  export type TransportProps = Native & RootProps & Regions<TransportReading> & {
    label: string
    playback: TransportReading['playback']
    position: number
    duration: number
    disabled?: boolean
    om?: false | TransportOM
    oncommand: (command: TransportCommand) => void
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import Button from './Button.svelte'
  import Binding from '../readouts/Binding.svelte'
  import Label from '../readouts/Label.svelte'
  import Time from '../readouts/Time.svelte'
  import Value from '../readouts/Value.svelte'
  import paused from '../assets/c240768a14699449.svg'
  import playing from '../assets/a45266028440f27a.svg'
  import play from '../assets/b352f65ac6191462.svg'
  import playHover from '../assets/fe35aa30e26738eb.svg'
  import playActive from '../assets/cfee4092196bd676.svg'
  import pause from '../assets/a605f8d3b78d93e8.svg'
  import pauseHover from '../assets/70162af5104809ee.svg'
  import pauseActive from '../assets/1f1c3207e521a17c.svg'

  let {
    label, playback, position, duration, disabled = false, om, oncommand,
    class: className, style, above, below, leading, trailing, ...native
  }: TransportProps = $props()
  const fraction = $derived(duration > 0 ? Math.max(0, Math.min(1, position / duration)) : 0)
  const reading: TransportReading = $derived({ label, playback, position, duration, fraction, disabled })
  const parts = $derived(om || {})
  const clock = $derived(typeof parts.clock === 'object' ? parts.clock : {})
  const running = $derived(playback === 'playing')

  function preventRepeat(event: KeyboardEvent) {
    if (event.repeat && event.key === 'Enter') event.preventDefault()
  }
</script>

<Frame family="Transport" {reading} class={className} {style} {above} {below} {leading} {trailing}>
  <div class="stack">
    {#if typeof parts.status === 'function'}
      {@render parts.status(reading)}
    {:else if parts.status}
      <div data-part="status">
        {#if playback === 'stopped'}<span class="square"></span>
        {:else}<img src={running ? playing : paused} width="7" height="7" alt="" />{/if}
        <Label tone={running ? 'green' : playback === 'paused' ? 'pink' : 'red'}
          {...parts.status === true ? {} : parts.status} text={playback.toUpperCase()} />
      </div>
    {/if}
    <div aria-label={label} {...native} role="group" data-part="control" data-playback={playback}>
      <Button action="&lt;" aria-label="Back" {disabled} onkeydown={preventRepeat} onclick={() => oncommand('back')} />
      <button type="button" aria-label={running ? 'Pause' : 'Play'} {disabled}
        onkeydown={preventRepeat} onclick={() => oncommand(running ? 'pause' : 'play')}>
        <span class="key" style:--normal={`url("${running ? pause : play}")`}
          style:--hover={`url("${running ? pauseHover : playHover}")`}
          style:--pressed={`url("${running ? pauseActive : playActive}")`}></span>
      </button>
      <button type="button" class="stop" aria-label="Stop" {disabled}
        onkeydown={preventRepeat} onclick={() => oncommand('stop')}>
        <span class:filled={playback === 'stopped'}></span>
      </button>
      <Button action="&gt;" aria-label="Forward" {disabled} onkeydown={preventRepeat} onclick={() => oncommand('forward')} />
    </div>
    {#if typeof parts.clock === 'function'}
      {@render parts.clock(reading)}
    {:else if parts.clock}
      <div data-part="clock">
        <Time {...clock.position} format="elapsed" value={position} />
        <span class="separator">/</span>
        <div class="duration"><Time {...clock.duration} format="elapsed" value={duration} /></div>
      </div>
    {/if}
    {#if typeof parts.speed === 'function'}
      {@render parts.speed(reading)}
    {:else if parts.speed !== undefined && parts.speed !== false}
      <Value treatment="plain" om={{ prefix: 'RATE', unit: 'X' }}
        {...typeof parts.speed === 'number' ? { value: parts.speed.toFixed(2) } : parts.speed} />
    {/if}
    {#if typeof parts.progress === 'function'}
      {@render parts.progress(reading)}
    {:else if parts.progress}
      <div data-part="progress">
        <span class="segments" aria-hidden="true" style:--fill={fraction * 100 + '%'}></span>
        <Value treatment="plain" om={{ unit: '%' }} {...parts.progress === true ? {} : parts.progress}
          value={Math.round(fraction * 100)} />
      </div>
    {/if}
    {#if typeof parts.binding === 'function'}{@render parts.binding(reading)}
    {:else if parts.binding}<Binding {...parts.binding} />{/if}
  </div>
</Frame>

<style>
  .stack, [data-part], .duration { display: flex; align-items: center; gap: 6px; }
  .stack { flex-direction: column; align-items: start; --tt-label-tracking: 1px; }
  .square { width: 7px; height: 7px; background: var(--tt-red); }
  [data-part="control"] { gap: 4px; }
  button {
    display: grid;
    place-items: center;
    width: 27px;
    height: 27px;
    appearance: none;
    padding: 0;
    margin: 0;
    border: 0;
    border-radius: 0;
    background: transparent;
    cursor: pointer;
    touch-action: manipulation;
  }
  button:disabled { filter: opacity(44%); cursor: default; }
  button:focus-visible { outline: 1px solid var(--tt-blue); outline-offset: -1px; }
  button:enabled:active { outline: none; }
  .key { width: 21px; height: 21px; background: var(--normal); }
  .stop { outline-color: var(--tt-red); }
  .stop span { width: 7px; height: 7px; box-sizing: content-box; border: 1px solid var(--tt-red); }
  .stop .filled { background: var(--tt-red); }
  @media (hover: hover) {
    button:enabled:hover:where(:not(:focus-visible)) .key { background-image: var(--hover); }
    .stop:enabled:hover:where(:not(:focus-visible)) span { box-shadow: 0 0 0 2px var(--tt-red); }
  }
  button:enabled:active .key { background-image: var(--pressed); }
  .stop:enabled:active span { background: var(--tt-paper); border-color: var(--tt-paper); transform: translateY(1px); }

  .separator { position: relative; top: 1px; color: var(--tt-line); }
  .duration :global([data-part="reading"] > img) { display: none; }
  [data-part="progress"] { gap: 8px; }
  .segments {
    width: 98px;
    height: 5px;
    background: linear-gradient(to right, var(--tt-blue) var(--fill), var(--tt-line) var(--fill));
    mask: repeating-linear-gradient(to right, black 0 8px, transparent 8px 10px);
  }
</style>
