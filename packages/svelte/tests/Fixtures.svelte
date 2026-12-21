<script lang="ts">
  import ChannelFixtures from './ChannelFixtures.svelte'
  import TimelineFixtures from './TimelineFixtures.svelte'
  import InstrumentFixtures from './InstrumentFixtures.svelte'
  import PositionFixtures from './PositionFixtures.svelte'
  import { Label, Value, Meter, Marker, Scale, Fader, Button, Switch, Selector, OptionRow, StateLamp, Delta } from '@totemui/svelte'
  import type { MarkerShape, Tone, Treatment, FaderReading, Orientation, FaderOM, DeltaReading } from '@totemui/svelte'

  const tones: Tone[] = ['paper', 'muted', 'blue', 'green', 'red', 'pink']
  const treatments: Treatment[] = ['inverse', 'plain', 'accent']
  const shapes: MarkerShape[] = ['square','tick','dot','diamond','cross','chevron','plus','rise','outline','bar','peak','cap']
  const axes: Orientation[] = ['horizontal', 'vertical']
  const lamps = ['on', 'off', 'selected', 'pending'] as const
  const sources = [
    { id: 'a', code: 'A', label: 'PAD' },
    { id: 'b', code: 'B', label: 'MIC' },
    { id: 'c', code: 'C', label: 'AUX' }
  ]
  let gain = $state(70)
  let commits = $state(0)
  let last = $state(0)
  let secondary = $state(70)
  let decimal = $state(0)
  let on = $state(true)
  let details = $state(true)
  let level = $state(0)
  let mode = $state(0)
  let monitor = $state(false)
  let include = $state(false)
  let choice = $state('a')
  let presses = $state(0)
  let events = $state<string[]>([])
  const routes = [
    { ...sources[0], description: 'FIRST' },
    { ...sources[1], disabled: true },
    { ...sources[2], description: 'LAST' }
  ]

  // Simulate a JavaScript caller that can pass conflicting fields despite static types.
  const reused = {
    value: { value: 22, om: { unit: '%' } },
    label: { text: 'WRONG', tone: 'green' },
    scale: { min: 40, orientation: 'vertical', om: { limits: true } }
  } as unknown as FaderOM
  const bank = $state(Array.from({ length: 100 }, (_, id) => ({ id, meter: { value: 50 } })))
</script>

<div class="grid">
  <form>
    <Fader id="main" name="gain" label="GAIN" bind:value={gain} oncommit={v => { commits++; last=v }} />
    <output id="commit">{commits}</output>
    <output id="change">{gain}</output>
    <output id="last">{last}</output>
    <button type="reset">Reset</button>
  </form>
  <Fader id="vertical" label="VERT" orientation="vertical" bind:value={secondary} />
  <Fader id="decimal" label="FINE" min={-1} max={1} step={0.1} bind:value={decimal} />
  <Fader id="disabled" label="OFF" value={70} disabled />
</div>

<div class="grid" id="models">
  {#each tones as tone}<Label text="GAIN" {tone} />{/each}
  {#each treatments as treatment}<Value value="0.72" {treatment} />{/each}
  {#each shapes as shape}<Marker {shape} />{/each}
  {#each axes as orientation}<Scale {orientation} />{/each}
  {#each axes as orientation}
    <Meter value={70} {orientation} om={{threshold:85, peak:90}} />
    <Meter value={70} {orientation} fill="segmented" om={{threshold:85, peak:90}} />
  {/each}
  {#each axes as orientation}
    <Fader label="REF" value={70} {orientation} />
    <Fader label="REF" value={70} {orientation} disabled />
  {/each}
  {#each lamps as state}<StateLamp {state} />{/each}
  <Delta baseline={0.58} current={0.72} />
  <Delta baseline={0.58} current={0.72} layout="stacked" />
  {#each [false, true] as disabled}
    <Button action="TRIGGER" {disabled} />
  {/each}
  {#each [true, false] as selected}
    {#each [false, true] as disabled}
      <Switch label="MONITOR" checked={selected} {disabled} />
      <OptionRow name="KICK 03" {selected} {disabled} />
    {/each}
  {/each}
  {#each sources as source}
    {#each [false, true] as disabled}
      <Selector label="SOURCE" value={source.id} options={sources} {disabled} />
    {/each}
  {/each}
  <ChannelFixtures />
  <TimelineFixtures />
  <PositionFixtures />
  <InstrumentFixtures />
</div>

<div class="grid">
  <button id="extras" onclick={() => on = !on}>Toggle extras</button>
  <button id="details" onclick={() => details = !details}>Toggle regions</button>
  <button id="mode" onclick={() => mode = (mode + 1) % 3}>Meter scale</button>
  <button id="out" onclick={() => level = (level + 25) % 125}>Raise level</button>
  <button id="update" onclick={() => bank[51].meter.value++}>Change one</button>
  {#snippet replacement(r: FaderReading)}
    <span id="replacement">{r.value} UNITS</span>
  {/snippet}
  <div id="combo">
    <Fader label="GAIN" bind:value={gain} om={on && {
      label: true, value: replacement, scale: true, peak: 0,
      meter: {value: level, om: {peak:0, threshold:0, scale:mode === 0 ? undefined : mode === 1}}
    }}>
      {#snippet leading(r)}{#if details}<span>{r.min}</span>{/if}{/snippet}
      {#snippet trailing(r)}{#if details}<span>{r.max}</span>{/if}{/snippet}
      {#snippet above(r)}{#if details}<span>{r.label}</span>{/if}{/snippet}
      {#snippet below(r)}{#if details}<span id="difference">{r.value - level}</span>{/if}{/snippet}
    </Fader>
  </div>
  <div id="owned"><Fader label="GAIN" value={70} om={reused} /></div>

  <div id="custom"><Meter value={level} om={false}>
    {#snippet trailing(r)}<span>{r.max - r.value} FREE</span>{/snippet}
  </Meter></div>
  <div id="optional">
    <Label text="GAIN" om={on && {rule:true,id:'00'}} />
    <Value value={0} om={on && {prefix:'IN', unit:{text:'HZ',tone:'green'}}} />
    <Scale om={on && {divisions:true,labels:false}} />
    <Meter value={level} orientation="vertical" om={{scale:{om:{labels:true}}}} />
  </div>
</div>
<div id="compact"><Fader label="GAIN" value={70} om={{label:true,value:{om:{unit:'%'}},scale:true}} /></div>
<div class="grid" id="signals">
  <Button action="FIRE" onclick={() => presses++} om={{id: '01', target: 'KICK', count: hits}} />
  {#snippet hits()}<output id="hits">{presses}</output>{/snippet}
  <Switch label="LISTEN" bind:checked={monitor} om={{label:true, state:true, effect:'CUE'}}
    oncommit={(v, edit) => events.push('listen/' + v + '/' + edit.source)} />
  <OptionRow name="SNARE" bind:selected={include}
    om={{metadata:{label:'KIT',value:'08'}, confidence:0}}
    oncommit={(v, edit) => events.push('include/' + v + '/' + edit.source)} />
  <Selector label="ROUTE" bind:value={choice} options={routes}
    om={{description:true, preview:{value:0}}}
    oncommit={(v, edit) => events.push('route/' + v + '/' + edit.source)}>
    {#snippet below(r)}<output id="route">{r.selected?.label}</output>{/snippet}
  </Selector>
  <Button action="HOST" onclick={() => { monitor = false; include = true; choice = 'c' }} />
  <output id="edits">{events.join(',')}</output>
  <StateLamp state="pending" om={false} />
  <Delta baseline={.3} current={.1} om={{current: present}} />
  {#snippet present(r: DeltaReading)}
    <output id="present">{r.current}</output>
  {/snippet}
</div>
<div id="bank">
  {#each bank as ch (ch.id)}
    <Fader label={'GAIN ' + ch.id} value={70} om={{ meter:ch.meter, label:true }} />
  {/each}
</div>

<style>
  .grid { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 16px; padding: 20px; }
  #bank { display: grid; grid-template-columns: repeat(5, 1fr); }
  #compact { display: flex; width: max-content; background: #07070a; }
</style>
