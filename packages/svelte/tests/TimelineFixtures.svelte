<script lang="ts">
  import { Playhead, TimeAxis, ChatOutput, EventLanes, type Track } from '@totemui/svelte'
  import { response } from '../src/demo/example.js'
  import { Scrubber, RangeSelector, TextInput, Transport, Button, type Interval, type ChatOutputReading } from '@totemui/svelte'
  import SampleEditor from '../src/demo/recipes/SampleEditor.svelte'
  import Trace from '../src/demo/recipes/Trace.svelte'
  const playbackStates = ['paused', 'playing', 'stopped'] as const
  const sentAt = new Date('2026-12-19T13:04:32Z')
  let position = $state(24)
  let sample = $state(24)
  let loop = $state<Interval>([12,36])
  let collapsed = $state<Interval>([30,30])
  let edits = $state<string[]>([])
  let message = $state('')
  let submits = $state(0)
  let counter = $state(true)
  let capacity = $state(false)
  let extras = $state(true)
  let runs = $state<ChatOutputReading['runs']>([{text:'Keep  this\n', highlight:'blue'}])
  const sizes = ['reading','compact'] as const
  const highlights = ['marker','ink','off'] as const
  const densities = ['full','sparse'] as const

  const shapes = ['square', 'tick', 'dot', 'square', 'tick'] as const
  const tracks: Track[] = ['EVT', 'SIG', 'ERR', 'IO'].map((label, i) => ({
    id: label, label,
    events: [18, 44, 73, 102, 128].map((time,j) => ({time, shape: shapes[j], detail: i % 2 !== j % 2}))
  }))
</script>

<Playhead />
<Playhead treatment="solid" />
<Playhead treatment="overlay" />
<TimeAxis elapsed={12} span={30} />
<TimeAxis elapsed={12} span={30} ticks="major" />
{#each [false, true] as disabled}
  <Scrubber label="SEEK" value={24} duration={60} {disabled} />
  <RangeSelector label="LOOP" value={[12,36]} max={60} {disabled} />
  <TextInput label="MESSAGE" value="Use shorter steps." {disabled} />
{/each}
{#each playbackStates as playback}
  {#each [false,true] as disabled}
    <Transport label="Playback" {playback} {disabled} position={24} duration={60} oncommand={() => {}} />
  {/each}
{/each}
{#each densities as density}
  <EventLanes {tracks} window={[0,173]} {density} om={{playhead:{at:114}}} />
{/each}
<div id="SampleEditor" class="recipe"><SampleEditor bind:position /></div>
<div id="Trace" class="recipe">
  <Trace {sentAt} instruction="Use shorter steps." cursor={6.4} />
  <Trace {sentAt} instruction="Use shorter steps." appliedAt={new Date(sentAt.getTime()+9100)}
    excerpt="Tap the key once." cursor={13.3} />
</div>
{#each highlights as highlight}
  {#each sizes as size}
    <ChatOutput runs={response} {highlight} {size} om={{header:'TOTEMUI',time:12}} />
  {/each}
{/each}

<div id="timeline">
  <Scrubber label="Position" duration={60} bind:value={sample}
    om={extras && {timecode:true, bufferedRange:[0,0], markers:[{time:0,shape:'tick'}]}}
    oncommit={(v,e) => edits.push('seek/' + v + '/' + e.source)} />
  <RangeSelector label="Edit" bind:value={loop} max={60} minSpan={2} om={extras && {
    endpoints:true, span:true, scale:true, distribution:{samples:[10,60,20]}
  }} oncommit={(v,e) => edits.push('edit/' + v.join('-') + '/' + e.source)} />
  <RangeSelector label="Collapsed" bind:value={collapsed} max={60} />
  <output id="positions">{sample}/{loop.join('-')}/{collapsed.join('-')}</output>
  <output id="timelineEdits">{edits.join(',')}</output>
  <Button action="Extras" onclick={() => extras = !extras} />
  <TimeAxis elapsed={0} span={60} om={{clock:sentAt}} />
  <EventLanes tracks={[{id:'s',label:'ONE',events:[{time:0,shape:'dot'},{time:4,shape:'tick'}]}]}
    window={[0,3]} om={{playhead:{at:sample}}} />
  <form onsubmit={e => { e.preventDefault(); submits++ }}>
    {#snippet custom()}<span data-trace>TRACE</span>{/snippet}
    <TextInput label="Instruction" name="instruction" bind:value={message} required
      oncommit={v => edits.push('text/'+v)}
      om={{label:true, tokenCount:counter && { current:message.length,total:100 },
        budget: capacity && {value:message.length},trace:custom}} />
    <Button type="submit" action="Submit" />
    <output id="submission">{submits}/{message}</output>
  </form>
  <Button action="Counter" onclick={() => counter = !counter} />
  <Button action="Capacity" onclick={() => capacity = !capacity} />
  <ChatOutput {runs} size="compact" om={{time:0, streaming:extras}} />
  <Button action="Append" onclick={() => runs = [...runs,{text:'\n<mark>plain</mark>',highlight:'green'}]} />
</div>

<style>
  #timeline { display: flex; gap: 16px; align-items: start; flex-wrap: wrap; }
  #timeline form { display: grid; justify-items: start; }
  :global(#models > [data-totem="TextInput"] input) { caret-animation: manual; }
  .recipe { display: flex; width: max-content; gap: 40px; background: var(--tt-ink); }
</style>
