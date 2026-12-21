<script lang="ts">
  import { Binding, Button, Counter, DataTag, Encoder, FaceKeys, Fader, Live, OptionRow, Selector,
    Sparkline, StateLamp, Stepper, Switch, Time, TriggerPad } from '@totemui/svelte'
  import Budget from '../src/demo/recipes/Budget.svelte'
  import ChannelStrip from '../src/demo/recipes/ChannelStrip.svelte'
  import ParameterMonitor from '../src/demo/recipes/ParameterMonitor.svelte'
  import PerformancePad from '../src/demo/recipes/PerformancePad.svelte'

  const assignments = [
    {key:'J',action:'CONFIRM',face:'blue'}, {key:'I',action:'LIVE',face:'green'},
    {key:'L',action:'EJECT',face:'red'}, {key:'K',action:'PIN',face:'pink'}
  ] as const
  const samples = [38,42,32,35,48,52,45,45,60,80,68,35,18,25,40,45,35,50,60,52,65,90,78,62,65,55,60,70]
  const plots = ['line','stepped','bars','filled'] as const
  const inputs = ['key','chord','gamepad','midi'] as const
  const padNumber = (value: number) => String(value).padStart(2,'0')
  let mix = $state(0.5)
  let position = $state(1)
  let commits = $state(0)
  let hits = $state(0)
  let releases = $state(0)
  let cancelled = $state(0)
  let disabled = $state(false)
  let mounted = $state(true)
  let pressure = $state<number | null>(0)
  const key = { input: 'key', keys: ['K'], face: 'green' } as const
  const stamp = { format: 'elapsed', value: 0 } as const
  let track = $state<number[]>([])
</script>

<FaceKeys title="TOTEMUI" keys={assignments} />
<FaceKeys layout="keys" keys={assignments} />
<FaceKeys layout="inline" keys={assignments} />
{#each plots as plot}<Sparkline {plot} {samples} />{/each}
<Time format="clock" value={new Date('2026-12-19T13:04:32.360Z')} />
<Time format="relative" value={12.36} />
<Time format="elapsed" value={12.36} />
<Time format="remaining" value={12.36} />
<Counter current={700} total={1000} />
<Counter current={700} total={1000} layout="stacked" />
{#each inputs as input}
  {#each assignments as { key, face }}
    <Binding {input} {face} keys={input === 'midi' ? ['CC 07'] : input === 'chord' ? ['SHIFT',key] : [key]} />
  {/each}
{/each}
<Live state="live" />
<Live state="held" />
<Live state="offline" />
<DataTag title="IDEA 05" value={85} />
<DataTag title="IDEA 05" value={85} state="idle" />
<DataTag title="IDEA 05" value={85} state="pinned" />
{#each [false,true] as disabled}
  <Encoder label="MIX" value={0.72} max={1} step={0.01} {disabled} />
  <Stepper label="STEP" value={8} format={padNumber} {disabled} />
  <TriggerPad action="HIT" {disabled} />
{/each}

<div class="recipe" id="Budget"><Budget used={700} total={1000} /><Budget used={900} total={1000} /></div>
<div class="recipe" id="ParameterMonitor"><ParameterMonitor label="GAIN" baseline={60} {samples} window={10} /></div>
<div class="recipe" id="ChannelStrip"><ChannelStrip gain={70} monitor {samples} output={50} /></div>
<div class="recipe" id="PerformancePad"><PerformancePad /></div>
<div id="study">
  <Encoder id="mix" label="MIX" bind:value={mix} max={1} step={0.1} sensitivity={8}
    om={{ label:true, value:true, secondaryValue:0, limits:true, step:true, delta:{baseline:0}, binding:key }}
    {disabled} oncommit={() => commits++} />
  <Stepper label="Bank" bind:value={position} min={0} max={2} defaultValue={0}
    om={{default:true, limits:true, label:true, delta:{baseline:0}, binding:key}} />
  {#if mounted}
    <TriggerPad id="strike" action="TAP" shortcut="K" {disabled} om={{hold:0, repeat:0, pressure:0, binding:key}}
      onhit={hit => { hits++; pressure = hit.pressure }}
      onrelease={event => { releases++; if (event.cancelled) cancelled++ }} />
  {/if}
  <output id="mixStatus">{mix}/{commits}</output>
  <output id="padStatus">{hits}/{releases}/{cancelled}/{pressure ?? 'unknown'}</output>
  <output id="bankPosition">{position}</output>
  <Button action="DISABLE" onclick={() => disabled = !disabled} />
  <Button action="MOUNT" onclick={() => mounted = !mounted} />
  <Button id="sample" action="SAMPLE" onclick={() => track.push(track.length ? 105 : 0)}
    om={{count:0, binding:key, lastTrigger:stamp, activity:{state:'held'}}} />
  <Switch label="Gate" checked om={{lastChange:stamp, activity:{state:'offline'}, binding:key}} />
  <StateLamp state="on" om={{elapsed:0}} />
  <Selector label="Source" options={[{id:'a',label:'A'}]} value="a"
    om={{bindings:[key], trend:{samples:track}}} />
  <OptionRow name="Item" selected om={{binding:key, preview:{samples:track}}} />
  <Fader label="Level" value={42} om={{binding:key,history:{samples:track}}} />
  <Fader label="Level & latest" value={42} om={{history:{samples:track, om:{latest:true}}}} />
  <Sparkline samples={track} om={{window:0, extrema:true}} />
  <Counter current={1} total={1} om={{remaining:true}} />
  <Time format="remaining" value={60.29} om={{label:true, fraction:true}} />
  <DataTag title="ZERO" value={0} om={{leader:false}} />
  <Budget used={0} total={0} />
</div>

<style>
  .recipe { display: flex; width: max-content; gap: 40px; background: var(--tt-ink); }
  #study { display: flex; flex-wrap: wrap; align-items: flex-start; gap: 16px; }
</style>
