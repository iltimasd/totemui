<script lang="ts">
  import { Chip, WheelSlot, Blip, Header, Status, FrequencyTag, Controls, IdeaWheel, Scope, type ScopeReading } from '@totemui/svelte'
  import { directions, keys, parameters } from '../src/demo/instrument/data.js'
  const treatments = ['inverse', 'plain', 'accent'] as const
  const edges = ['square','notched'] as const
  const states = ['selected','idle'] as const
  const kinds = ['tick','chevron','cross','plus','dot','diamond'] as const
  let selected = $state('hold')
  let details = $state(true)
  let angle = $state<number | undefined>(90)
</script>

{#each treatments as treatment}
  <Chip label="GAIN" value="0.72" {treatment} />
  <Status items={parameters} {treatment} om={{footer:{rate:122,depth:49}}} />
{/each}
{#each states as state}
  {#each edges as edge}
    <WheelSlot label="FORK" {state} {edge} />
  {/each}
{/each}
{#each kinds as kind}<Blip {kind} />{/each}
{#each ['selected','idle','live'] as const as state}<FrequencyTag frequency="134.95" {state} />{/each}
{#each ['inverse','plain'] as const as treatment}
  <Header title="TOTEMUI" {treatment} om={{keys:{keys},status:'READY',readouts:{simulation:15,motion:14}}} />
{/each}
<Controls palette="GLACIER" motion="15 FPS" variants="PX 4" />
<Controls palette="GLACIER" motion="15 FPS" variants="PX 5" layout="inline" />
{#each ['fork','expand','reframe','branch','hold','cut','cite','synth'] as selection}
  <IdeaWheel items={directions} {selection} />
{/each}
<Scope blips={[]} angle={0} />
<Scope blips={[]} sweep="still" />

<div id="readouts">
  {#snippet custom()}<span data-test="replacement">ALT</span>{/snippet}
  <Header title="TEST" om={details && {keys:custom,status:custom,readouts:custom}} />
  <Status items={parameters} om={details && {footer:custom}} />
  <FrequencyTag frequency="130.00" om={{leader:details}} />
  <Blip kind="dot" tone="blue" />
  <WheelSlot label="HOLD" state={selected === 'hold' ? 'selected' : 'idle'} om={{pinned:true}} />
  <IdeaWheel items={directions} selection={selected} om={details && {caption:false}}>
    {#snippet below(r)}<span id="selection">{r.selected?.label ?? 'NONE'}</span>{/snippet}
  </IdeaWheel>
  <Scope blips={[{id:'contact', point:{x:-24,y:12}, kind:'cross', tag:'A1'}]} {angle}
    om={details && {tags:true,caption:custom}}>
    {#snippet below(r: ScopeReading)}<span id="angle">{r.angle}</span>{/snippet}
  </Scope>
  <button onclick={() => details = !details}>Readout detail</button>
  <button onclick={() => selected = 'unknown'}>Clear selection</button>
  <button onclick={() => angle = angle === undefined ? 90 : undefined}>Run sweep</button>
</div>

<style>
  #readouts { display: flex; flex-wrap: wrap; gap: 20px; align-items: start; }
</style>
