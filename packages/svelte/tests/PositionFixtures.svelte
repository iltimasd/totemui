<script lang="ts">
  import { Callout, Grid, MovementTrail, Panel, XYPad, type Point, type XYPadReading } from '@totemui/svelte'
  import { movement } from '../src/demo/example.js'
  const point = { x: 12, y: 5 }
  const xRange = { min: -16, max: 16, step: .5 }
  const yRange = { min: -8, max: 8, step: .25 }
  const previous = { x: 0, y: 5 }
  let value = $state<Point>(point)
  let edits = $state<string[]>([])
  let details = $state(true)
  let disabled = $state(false)
</script>

<Grid />
<Grid system="polar" />
{#each ['cartesian', 'polar'] as const as system}
  <Grid {system} display="coordinates" {point} />
  <Grid {system} display="both" {point} />
{/each}
<MovementTrail points={movement} />
<MovementTrail points={movement} path="solid" />
<Panel title="SCOPE" />
<Panel title="SCOPE" titleStyle="caption" />
{#each ['neutral', 'signal', 'secondary'] as const as accent}
  <Callout {accent} lines={['SIG 35', 'SNR -7', 'DUR 6.9s']} />
{/each}
{#each [false, true] as disabled}
  <XYPad label="Orbit" value={movement[movement.length - 1]} {disabled} />
{/each}

<div id="spatial">
  <XYPad label="Move" bind:value {xRange} {yRange} {disabled}
    om={details && { grid: true, coordinates: true, axisLabels: true,
      trail: { points: [previous] }, binding: { input: 'midi', keys: ['CC 07'] } }}
    oncommit={(v,e) => edits.push(v.x + '/' + v.y + '/' + e.source)}>
    {#snippet below(r)}<output id="xy">{r.value.x}/{r.value.y}/{r.active}</output>{/snippet}
  </XYPad>
  <output id="xy-edits">{edits.join(',')}</output>
  <button id="xy-detail" onclick={() => details = !details}>Pad details</button>
  <button id="xy-disable" onclick={() => disabled = !disabled}>Pad lock</button>
  <button id="xy-set" onclick={() => value = { x: -12, y: -5 }}>Pad update</button>

  <Grid id="polar" display="both" system="polar" point={value} {xRange} {yRange} {previous}
    om={details && { point:true, previous:true, system:true, quadrants:{upperRight:'NE'}, distance:'travel', trail:true }} />
  <Grid id="radius" display="coordinates" point={value} om={{distance:'radius',system:true}} />
  <Grid id="supplied" trail={[previous,value]} om={{axes:false, center:false, divisions:false}} />
  <Grid id="quiet" trail={[previous,value]} om={{trail:false}} />
  <MovementTrail id="none" points={[]} />
  <MovementTrail id="single" points={[value]} om={{grid:true}} />
  <MovementTrail id="only" points={[previous,value]} om={false} />

  {#snippet replace(r: XYPadReading)}<span data-custom>{r.value.x}</span>{/snippet}
  <XYPad label="Replace" {value} om={{coordinates:replace, grid:replace, trail:replace, binding:replace, axisLabels:replace}} />
  <Panel id="filled" title="LIVE" om={{ content:details }}><div style="width:152px;height:60px">Readout</div></Panel>
  {#snippet body()}<span>Changed</span>{/snippet}
  <Panel id="swapped" title="HOST" om={{content:body}}>Hidden</Panel>
  <Callout id="short" lines={['NOW','0']} />
  <Callout id="extra" lines={['SIGNAL','0','Hidden']} om={{third:body}} />
</div>

<style>
  #spatial { display: flex; align-items: start; flex-wrap: wrap; gap: 16px; }
</style>
