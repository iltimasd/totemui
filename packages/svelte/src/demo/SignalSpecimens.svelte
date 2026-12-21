<script lang="ts">
  import {
    Button, Delta, Encoder, Fader, Label, OptionRow, RangeSelector, Scrubber, Selector, Stepper,
    Switch, TextInput, Transport, TriggerPad, XYPad,
    type Interval, type Orientation, type Point, type SelectorOption, type TransportCommand,
    type TransportReading, type FaderReading
  } from '@totemui/svelte'
  import Choices from './Choices.svelte'
  import SignalChrome from './SignalChrome.svelte'
  import type { SharedCatalog } from './shared.svelte.js'

  let { family, shared }: { family: string; shared: SharedCatalog } = $props()

  const sources: SelectorOption[] = [
    { id: 'A', code: 'A', label: 'PAD' },
    { id: 'B', code: 'B', label: 'MIC' },
    { id: 'C', code: 'C', label: 'AUX' }
  ]
  const faderDetails = ['Label', 'Value', 'Scale', 'Meter', 'Peak', 'History', 'Binding', 'Custom'] as const
  type Detail = typeof faderDetails[number]
  const presets = {
    Minimal: [] as Detail[],
    Standard: ['Label', 'Value', 'Scale', 'History'] as Detail[],
    Maximal: [...faderDetails] as Detail[]
  }

  let disabled = $state(false)
  let om = $state<Record<string, boolean>>({})
  let fires = $state(0)
  let orientation = $state('Horizontal')
  let details = $state<Detail[]>([...presets.Maximal])
  let mix = $state(0.72)
  let choice = $state('A')
  let selected = $state(true)
  let selection = $state('Selected')
  let confidenceZero = $state(false)
  let padPlot = $state(false)
  let padSolid = $state(false)
  let padTrail = $state(false)

  const density = $derived(Object.entries(presets).find(([, keys]) =>
    keys.length === details.length && keys.every(key => details.includes(key)))?.[0] ?? '')
  const faderOm = $derived({
    label: details.includes('Label'),
    value: details.includes('Value') && { om: { unit: '%' } },
    scale: details.includes('Scale'),
    history: details.includes('History') && { samples: shared.samples },
    binding: details.includes('Binding') && {
      input: 'key' as const, keys: orientation === 'Horizontal' ? ['←', '→'] : ['↓', '↑'], face: 'blue' as const
    },
    meter: details.includes('Meter') && { value: shared.output, om: { threshold: 85, peak: 90 } },
    peak: details.includes('Peak') && 90
  })
  const axis = $derived((orientation === 'Vertical' ? 'vertical' : 'horizontal') as Orientation)
  const padPath = $derived(padSolid ? 'solid' as const : 'fading' as const)

  function applyPreset(id: string) {
    details = [...presets[id as keyof typeof presets]]
  }
  function setDetail(key: Detail, show: boolean) {
    details = show ? [...details, key] : details.filter(part => part !== key)
  }
  function setPosition(next: string) {
    shared.active = next === 'On'
  }
  function setSelection(next: string) {
    selection = next
    selected = next === 'Selected'
  }
  function setPlayback(next: string) {
    shared.playback = next.toLowerCase() as TransportReading['playback']
  }
  function command(action: TransportCommand) {
    if (action === 'forward') shared.playhead = Math.min(60, shared.playhead + 1)
    else if (action === 'back') shared.playhead = Math.max(0, shared.playhead - 1)
    else if (action === 'play') shared.playback = 'playing'
    else if (action === 'pause') shared.playback = 'paused'
    else if (action === 'stop') { shared.playback = 'stopped'; shared.playhead = 0 }
  }
  function hit() {
    shared.hits++
    shared.used = Math.min(1000, shared.used + 1)
  }

  const positionChoice = $derived(shared.active ? 'On' : 'Off')
  const playbackChoice = $derived(shared.playback[0].toUpperCase() + shared.playback.slice(1))
  $effect(() => {
    if (selected !== (selection === 'Selected')) selection = selected ? 'Selected' : 'Unselected'
  })
</script>

{#snippet previewTrail()}
  <span data-catalog-trail>TRAIL</span>
{/snippet}

{#snippet customDelta(r: FaderReading)}
  <div class="difference">
    <Label text="OUT" tone="green" />
    <Delta baseline={shared.output} current={r.value} om={{ current: true }} />
    <Label text="PP" tone="muted" />
  </div>
{/snippet}

{#snippet omPreview()}
  <span>PREVIEW</span>
{/snippet}

<div class="entry" data-catalog-signal={family}>
  {#if family === 'Button'}
    <SignalChrome bind:disabled omKeys={['Binding', 'Id', 'Activity', 'Target', 'Count', 'Last']} bind:om idPrefix="btn" />
    <div class="specimen" data-catalog-live>
      <Button action="TRIGGER" {disabled} onclick={() => fires++}
        om={{
          binding: om.Binding && { input: 'key', keys: ['K'], face: 'green' },
          id: om.Id && '01',
          activity: om.Activity && { state: 'held' },
          target: om.Target && 'KICK',
          count: om.Count && fires,
          lastTrigger: om.Last && { format: 'elapsed', value: 0 }
        }} />
    </div>
    <p class="status">FIRES {fires}</p>
  {:else if family === 'Switch'}
    <div data-catalog-axis="Position">
      <Selector label="Position" options={[{id:'On',label:'On'},{id:'Off',label:'Off'}]}
        bind:value={() => positionChoice, setPosition} />
    </div>
    <SignalChrome bind:disabled omKeys={['Label', 'Binding', 'State', 'Activity', 'Effect', 'Last']} bind:om idPrefix="switch" />
    <div class="specimen" data-catalog-live>
      <Switch label="MONITOR" bind:checked={() => shared.active, value => shared.active = value} {disabled}
        om={{
          label: om.Label,
          binding: om.Binding && { input: 'key', keys: ['K'], face: 'green' },
          state: om.State,
          activity: om.Activity && { state: shared.active ? 'live' : 'offline' },
          effect: om.Effect && 'CHANNEL',
          lastChange: om.Last && { format: 'elapsed', value: 0 }
        }} />
    </div>
  {:else if family === 'Fader'}
    <div class="row">
      <Choices axis="Orientation" values={['Horizontal', 'Vertical']} bind:value={orientation} />
      <div data-catalog-axis="Density">
        <Selector label="Density" options={['Minimal', 'Standard', 'Maximal'].map(id => ({ id, label: id }))}
          bind:value={() => density, applyPreset} />
      </div>
    </div>
    <SignalChrome bind:disabled idPrefix="fader" />
    <div class="options">
      {#each faderDetails as key (key)}
        <OptionRow name={key.toUpperCase()} bind:selected={() => details.includes(key), show => setDetail(key, show)} />
      {/each}
    </div>
    <div class="specimen instrument" data-catalog-live>
      <Fader label="GAIN" bind:value={() => shared.gain, value => shared.setGain(value)} orientation={axis} {disabled} om={faderOm}>
        {#snippet below(r)}
          {#if details.includes('Custom')}
            {@render customDelta(r)}
          {/if}
        {/snippet}
      </Fader>
    </div>
    <div class="output">
      <Fader label="OUTPUT" bind:value={() => shared.output, value => shared.output = value} om={{ label: true, value: { om: { unit: '%' } } }} />
    </div>
  {:else if family === 'Encoder'}
    <SignalChrome bind:disabled omKeys={['Label', 'Value', 'Secondary', 'Limits', 'Step', 'Delta', 'Binding']} bind:om idPrefix="enc" />
    <div class="specimen" data-catalog-live>
      <Encoder label="MIX" bind:value={mix} max={1} step={0.01} {disabled}
        om={{
          label: om.Label, value: om.Value, secondaryValue: om.Secondary && 0, limits: om.Limits, step: om.Step,
          delta: om.Delta && { baseline: 0 }, binding: om.Binding && { input: 'key', keys: ['K'], face: 'green' }
        }} />
    </div>
  {:else if family === 'XYPad'}
    <div class="row">
      <Switch id="PAD-GRID" label="GRID" bind:checked={padPlot} />
      <Switch id="PAD-SOLID" label="SOLID" bind:checked={padSolid} />
    </div>
    <SignalChrome bind:disabled omKeys={['Axis', 'Grid', 'Coordinates', 'Trail', 'Binding']} bind:om idPrefix="pad" />
    <div class="specimen" data-catalog-live>
      <XYPad label="Position" bind:value={() => shared.point, (next: Point) => shared.move(next)} xLabel="X PAN" yLabel="Y TILT" {disabled}
        om={{
          axisLabels: om.Axis || padPlot,
          grid: padPlot || om.Grid,
          coordinates: om.Coordinates,
          trail: (padTrail || om.Trail) && { points: shared.points, path: padPath },
          binding: om.Binding && { input: 'midi', keys: ['CC 07'] }
        }} />
      <OptionRow name="MOVEMENT TRAIL" bind:selected={padTrail} om={{ preview: previewTrail }} />
    </div>
  {:else if family === 'TextInput'}
    <SignalChrome bind:disabled omKeys={['Label', 'Shortcut', 'Count', 'Mode', 'Budget', 'Target', 'Last']} bind:om idPrefix="input" />
    <div class="specimen" data-catalog-live>
      <TextInput label="Message" bind:value={() => shared.instruction, value => shared.instruction = value} {disabled} placeholder="Enter a message"
        om={{
          label: om.Label,
          shortcut: om.Shortcut && { input: 'key', keys: ['ENTER'], face: 'blue' },
          tokenCount: om.Count && { current: shared.instruction.length, total: 100 },
          mode: om.Mode && 'DRAFT',
          budget: om.Budget && { value: shared.instruction.length },
          target: om.Target && 'TOTEMUI',
          lastSubmission: om.Last && { format: 'elapsed', value: 0 }
        }} />
    </div>
  {:else if family === 'Selector'}
    <div data-catalog-axis="Choice">
      <Selector label="Choice" options={[{id:'A',label:'A'},{id:'B',label:'B'},{id:'C',label:'C'}]} bind:value={choice} />
    </div>
    <SignalChrome bind:disabled omKeys={['Label', 'Bindings', 'Mode', 'Description', 'Preview', 'Previous', 'Trend']} bind:om idPrefix="sel" />
    <div class="specimen" data-catalog-live>
      <Selector label="SOURCE" options={sources} bind:value={choice} {disabled}
        om={{
          label: om.Label,
          bindings: om.Bindings && [{ input: 'key', keys: ['J'], face: 'blue' }],
          mode: om.Mode && 'PAD',
          description: om.Description,
          preview: om.Preview && { value: choice },
          previous: om.Previous && 'A',
          trend: om.Trend && { samples: shared.samples }
        }} />
    </div>
  {:else if family === 'TriggerPad'}
    <SignalChrome bind:disabled omKeys={['Binding', 'Pressure', 'Hold', 'Repeat']} bind:om idPrefix="trig" />
    <div class="specimen" data-catalog-live>
      <TriggerPad action="HIT" shortcut="K" {disabled} onhit={hit}
        om={{
          binding: om.Binding && { input: 'key', keys: ['K'], face: 'green' },
          pressure: om.Pressure && 0.7,
          hold: om.Hold && 0.4,
          repeat: om.Repeat && 4
        }} />
    </div>
    <p class="status">HITS {shared.hits}</p>
  {:else if family === 'Stepper'}
    <SignalChrome bind:disabled omKeys={['Label', 'Limits', 'Default', 'Delta', 'Binding']} bind:om idPrefix="step" />
    <div class="specimen" data-catalog-live>
      <Stepper label="STEP" bind:value={() => shared.step, value => shared.step = value} defaultValue={8} format={value => String(value).padStart(2, '0')} {disabled}
        om={{
          label: om.Label, limits: om.Limits, default: om.Default, delta: om.Delta && { baseline: 8 },
          binding: om.Binding && { input: 'key', keys: ['K'], face: 'green' }
        }} />
    </div>
  {:else if family === 'OptionRow'}
    <div data-catalog-axis="Selection">
      <Selector label="Selection" options={[{id:'Selected',label:'Selected'},{id:'Unselected',label:'Unselected'}]}
        bind:value={() => selection, setSelection} />
    </div>
    <SignalChrome bind:disabled omKeys={['Binding', 'Metadata', 'Confidence', 'Preview']} bind:om idPrefix="opt" />
    {#if om.Confidence}
      <Switch id="OPT-CONFZERO" label="CONFIDENCE 0" bind:checked={confidenceZero} />
    {/if}
    <div class="specimen" data-catalog-live>
      <OptionRow name="KICK 03" bind:selected {disabled}
        om={{
          binding: om.Binding && { input: 'key', keys: ['K'], face: 'green' },
          metadata: om.Metadata && { label: 'LANE', value: '08' },
          confidence: om.Confidence ? (confidenceZero ? 0 : 82) : undefined,
          preview: om.Preview && { samples: shared.samples }
        }}>
        {#snippet trailing()}
          <Label text="ROW" tone="muted" />
        {/snippet}
      </OptionRow>
    </div>
    <p class="status" data-catalog-opt-state>{selected ? 'SELECTED' : 'UNSELECTED'}</p>
  {:else if family === 'Scrubber'}
    <SignalChrome bind:disabled omKeys={['Label', 'Timecode', 'Markers', 'Buffer', 'Scale', 'Binding']} bind:om idPrefix="scrub" />
    <div class="specimen" data-catalog-live>
      <Scrubber label="SEEK" bind:value={() => shared.playhead, value => shared.playhead = value} duration={60} {disabled}
        om={{
          label: om.Label, timecode: om.Timecode,
          markers: om.Markers && [{ time: 12, shape: 'square' }, { time: 36, shape: 'dot' }],
          bufferedRange: om.Buffer && [0, 48], scale: om.Scale,
          binding: om.Binding && { input: 'key', keys: ['←', '→'], face: 'blue' }
        }} />
    </div>
  {:else if family === 'RangeSelector'}
    <SignalChrome bind:disabled omKeys={['Label', 'Endpoints', 'Span', 'Scale', 'Distribution', 'Binding']} bind:om idPrefix="range" />
    <div class="specimen" data-catalog-live>
      <RangeSelector label="LOOP" bind:value={() => shared.loop, (value: Interval) => shared.loop = value} max={60} minSpan={1} {disabled}
        om={{
          label: om.Label, endpoints: om.Endpoints, span: om.Span, scale: om.Scale,
          distribution: om.Distribution && { samples: shared.samples },
          binding: om.Binding && { input: 'key', keys: ['←', '→'], face: 'blue' }
        }} />
    </div>
  {:else if family === 'Transport'}
    <div data-catalog-axis="Playback">
      <Selector label="Playback" options={['Paused', 'Playing', 'Stopped'].map(id => ({ id, label: id }))}
        bind:value={() => playbackChoice, setPlayback} />
    </div>
    <SignalChrome bind:disabled omKeys={['Status', 'Clock', 'Speed', 'Progress', 'Binding']} bind:om idPrefix="trans" />
    <div class="specimen" data-catalog-live>
      <Transport label="Playback" playback={shared.playback} position={shared.playhead} duration={60} {disabled} oncommand={command}
        om={{
          status: om.Status, clock: om.Clock, speed: om.Speed && 1, progress: om.Progress,
          binding: om.Binding && { input: 'key', keys: ['SPACE'], face: 'green' }
        }} />
    </div>
  {/if}
</div>

<style>
  .entry, .specimen, .output { display: grid; gap: 6px; justify-items: start; min-width: 0; max-width: 100%; width: 100%; }
  .entry :global([data-catalog-axis]) { width: 100%; max-width: 100%; min-width: 0; }
  .entry :global([data-catalog-axis] [data-totem="Selector"]) {
    display: grid !important;
    grid-template-areas: "core" !important;
    grid-template-columns: minmax(0, 1fr) !important;
    grid-template-rows: auto !important;
    width: 100%;
    max-width: 100%;
    min-width: 0;
    justify-items: start;
  }
  .entry :global([data-catalog-axis] [data-part="core"]),
  .entry :global([data-catalog-axis] .selector),
  .entry :global([data-catalog-axis] [role="radiogroup"]) {
    width: 100%;
    max-width: 100%;
    min-width: 0;
  }
  .entry :global([data-catalog-axis] [data-part="core"]) { grid-area: core; }
  .entry :global([data-catalog-axis] .selector) { align-items: start; }
  .entry :global([data-catalog-axis] [role="radiogroup"]) {
    display: flex !important;
    flex-wrap: wrap;
    justify-content: flex-start;
  }
  .row, .difference { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-start; gap: 6px; width: 100%; max-width: 100%; }
  .row :global([data-catalog-axis]) { width: max-content; max-width: 100%; }
  .status { margin: 0; color: var(--tt-muted); }
  .options {
    --tt-option-width: 96px;
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-start;
    width: 100%;
    max-width: 100%;
  }
  .specimen { margin-top: 6px; }
  .difference { gap: 4px; }
  @media (max-width: 420px) {
    .options { --tt-option-width: 96px; }
  }
</style>
