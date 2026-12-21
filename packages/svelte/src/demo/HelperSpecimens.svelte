<script lang="ts">
  import {
    Fader, Label, Layer, ParallaxContext, Switch, Value,
    type ParallaxInput, type SwitchReading
  } from '@totemui/svelte'
  import Choices from './Choices.svelte'
  import { clock } from './motion.svelte.js'

  let { family }: { family: string } = $props()

  let motion = $state('On')
  let inputChoice = $state('Pointer')
  let disabled = $state(false)
  let depthChoice = $state('Front')
  let role = $state('Interactive')
  let gain = $state(70)
  let manual = $state({ x: 0.6, y: -0.4 })

  const travel = 4
  const moving = $derived(motion === 'On' && !disabled)
  const input = $derived.by((): ParallaxInput => {
    if (inputChoice === 'Manual') return { source: 'manual', x: manual.x, y: manual.y }
    return 'pointer'
  })
  const depth = $derived(depthChoice === 'Back' ? -1 : depthChoice === 'Flat' ? 0 : 1)
  const interactive = $derived(role === 'Interactive')

  function setGain(value: number) {
    gain = value
  }
</script>

{#snippet settingLabel(r: SwitchReading)}
  <label for={r.label}><Label text={r.label} tone="muted" /></label>
{/snippet}

<div class="entry" data-catalog-helper={family}>
  {#if family === 'ParallaxContext'}
    <Choices axis="Input" values={['Pointer', 'Manual']} bind:value={inputChoice} />
    <Choices axis="Motion" values={['On', 'Off']} bind:value={motion} />
    <Switch id="pctx-disabled" label="DISABLED" bind:checked={disabled} leading={settingLabel} />
    <div class="field" data-catalog-live>
      <ParallaxContext {clock} {travel} disabled={!moving} {input}>
        <Layer d={-1}>
          <div class="backdrop"></div>
        </Layer>
        <div class="still">
          <Label text="FIXED" tone="muted" />
          <Value treatment="plain" value={gain} om={{ unit: '%' }} />
        </div>
        <Layer d={1}>
          <div class="marks" aria-hidden="true">
            <span class="tick nw"></span>
            <span class="tick ne"></span>
            <span class="tick sw"></span>
            <span class="tick se"></span>
          </div>
        </Layer>
      </ParallaxContext>
    </div>
    <p class="note">Hover the field. Unwrapped children stay put. Decorative layers shift by whole pixels.</p>
    <a class="trial" href="#parallax">Open parallax trial</a>
  {:else if family === 'Layer'}
    <Choices axis="Depth" values={['Back', 'Flat', 'Front']} bind:value={depthChoice} />
    <Choices axis="Role" values={['Decorative', 'Interactive']} bind:value={role} />
    <div class="field" data-catalog-live>
      <ParallaxContext {clock} {travel} {input}>
        <Layer d={depth} {interactive}>
          {#if interactive}
            <Fader label="GAIN" aria-label="Helper layer gain" bind:value={() => gain, setGain}
              om={{ label: true, value: { om: { unit: '%' } } }} />
          {:else}
            <div class="plate">
              <Label text="MARK" tone="pink" />
            </div>
          {/if}
        </Layer>
      </ParallaxContext>
    </div>
    <p class="note">Decorative layers ignore the pointer. Interactive layers keep the wrapped fader usable.</p>
    <a class="trial" href="#parallax">Open parallax trial</a>
  {/if}
</div>

<style>
  .entry, .field { display: grid; gap: 6px; justify-items: start; min-width: 0; max-width: 100%; }
  .entry :global([data-catalog-axis]) { width: 100%; max-width: 100%; min-width: 0; }
  .field { width: min(220px, 100%); }
  .field :global(.parallax) {
    position: relative;
    width: 100%;
    min-height: 88px;
    padding: 10px;
    box-sizing: border-box;
  }
  .field :global([data-parallax-layer]:not([data-interactive])) { position: absolute; inset: 0; }
  .field :global([data-interactive]) { position: relative; }
  .backdrop {
    position: absolute;
    inset: 0;
    border: 1px solid var(--tt-line);
    background:
      linear-gradient(var(--tt-line) 1px, transparent 1px) 0 0 / 12px 12px,
      linear-gradient(90deg, var(--tt-line) 1px, transparent 1px) 0 0 / 12px 12px;
    opacity: 0.4;
  }
  .marks { position: absolute; inset: 0; }
  .tick { position: absolute; width: 7px; height: 7px; border: 1px solid var(--tt-pink); }
  .nw { top: 0; left: 0; border-right: 0; border-bottom: 0; }
  .ne { top: 0; right: 0; border-left: 0; border-bottom: 0; }
  .sw { bottom: 0; left: 0; border-right: 0; border-top: 0; }
  .se { bottom: 0; right: 0; border-left: 0; border-top: 0; }
  .still, .plate { display: grid; gap: 4px; justify-items: start; }
  .note { margin: 0; color: var(--tt-muted); max-width: 36ch; }
  .trial { color: var(--tt-blue); }
  label { cursor: pointer; }
</style>
