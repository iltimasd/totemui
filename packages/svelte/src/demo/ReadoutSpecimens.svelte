<script lang="ts">
  import Fps from './Fps.svelte'
  import { clock, createSweep } from './motion.svelte.js'
  import {
    Binding, Blip, Callout, ChatOutput, Chip, Controls, Counter, DataTag, Delta, EventLanes, FaceKeys,
    FrequencyTag, Grid, Header, Label, Live, Marker, Meter, MovementTrail, Panel, Playhead,
    Scale, Scope, Sparkline, StateLamp, Status, Switch, Time, TimeAxis, Value, WheelSlot,
    type BlipKind, type ChatOutputReading, type Face, type GridReading, type MarkerShape, type Tone,
    type Treatment, type Track
  } from '@totemui/svelte'
  import Choices from './Choices.svelte'
  import ReadoutChrome from './ReadoutChrome.svelte'
  import Direction from './instrument/Direction.svelte'
  import { response } from './example.js'
  import { directions, keys, parameters, targets } from './instrument/data.js'
  import type { SharedCatalog } from './shared.svelte.js'

  let { family, shared }: { family: string; shared: SharedCatalog } = $props()

  const tones = ['Paper', 'Muted', 'Blue', 'Green', 'Red', 'Pink'] as const
  const faces = ['Blue', 'Green', 'Red', 'Pink'] as const
  const faceKey: Record<string, string> = { Blue: 'J', Green: 'I', Red: 'L', Pink: 'K' }
  const tracks: Track[] = [
    { id: 'kick', label: 'KCK', events: [4, 12, 20, 28, 36, 44, 52].map(time => ({ time, shape: 'square' })) },
    { id: 'snare', label: 'SNR', events: [8, 16, 32, 40, 56].map(time => ({ time, shape: 'dot' })) },
    { id: 'hat', label: 'HAT', events: Array.from({length: 29}, (_, i) => ({
      time: 2 * (i + 1), shape: 'tick', detail: i % 4 !== 3
    })) },
    { id: 'cue', label: 'CUE', events: [12, 36, 53].map(time => ({ time, shape: 'dot', tone: 'green' })) }
  ]
  const stamp = new Date('2026-12-19T13:04:32Z')
  const bounds = { min: -64, max: 64 }

  let om = $state<Record<string, boolean>>({})
  let tone = $state('Paper')
  let input = $state('Key')
  let face = $state('Blue')
  let style = $state('Inverse')
  let format = $state('Clock')
  let lampChoice = $state<string | null>(null)
  let layout = $state('Horizontal')
  let system = $state<GridReading['system']>('cartesian')
  let display = $state<GridReading['display']>('grid')
  let systemChoice = $state('Cartesian')
  let displayChoice = $state('Grid')
  let orientation = $state('Horizontal')
  let fill = $state('Continuous')
  let plot = $state('Line')
  let path = $state('Fading')
  let stack = $state('Inline')
  let titleStyle = $state('Tab')
  let treatment = $state('Inverse')
  let chip = $state('Inverse')
  let freq = $state('Selected')
  let shape = $state('Diamond')
  let density = $state('Full')
  let play = $state('Checker')
  let ticks = $state('None')
  let accent = $state('Neutral')
  let livePick = $state<string | null>(null)
  let slotState = $state('Selected')
  let edge = $state('Square')
  let pinned = $state(false)
  let faceStyle = $state('Legend')
  let sweep = $state('Scanning')
  const dial = createSweep(() => sweep === 'Scanning')
  let tag = $state('Selected')
  let kind = $state('Tick')
  let ctrl = $state('Panel')
  let highlight = $state<ChatOutputReading['highlight']>('marker')
  let size = $state<ChatOutputReading['size']>('compact')
  let highlightChoice = $state('Marker')
  let sizePick = $state('Compact')
  let divisions = $state(false)
  let showId = $state(true)
  let segmented = $state(false)
  let content = $state(true)
  let third = $state(true)

  const toneValue = $derived(tone.toLowerCase() as Tone)
  const faceValue = $derived(face.toLowerCase() as Face)
  const inputValue = $derived((input === 'MIDI' ? 'midi' : input.toLowerCase()) as 'key' | 'chord' | 'gamepad' | 'midi')
  const bindingKeys = $derived(
    inputValue === 'midi' ? ['CC 07'] : inputValue === 'chord' ? ['SHIFT', faceKey[face]] : [faceKey[face]]
  )
  const markerShape = $derived(shape.toLowerCase() as MarkerShape)
  const wheelChoice = $derived(shared.wheelSelection[0].toUpperCase() + shared.wheelSelection.slice(1))
  const blipKind = $derived(kind.toLowerCase() as BlipKind)
  const lamp = $derived(lampChoice ?? (shared.active ? 'On' : 'Off'))
  const liveFollow = $derived(
    shared.liveFromPlayback === 'live' ? 'Live' : shared.liveFromPlayback === 'offline' ? 'Offline' : 'Held'
  )
  const live = $derived(livePick ?? liveFollow)
  const slotItem = $derived(directions.find(item => item.id === shared.wheelSelection) ?? directions[2])
  const counterCurrent = $derived(shared.hits > 0 ? shared.hits : shared.used)

  function setSystem(next: string) {
    systemChoice = next
    system = next.toLowerCase() as GridReading['system']
  }
  function setDisplay(next: string) {
    displayChoice = next
    display = next.toLowerCase() as GridReading['display']
  }
  function setHighlight(next: string) {
    highlightChoice = next
    highlight = next.toLowerCase() as ChatOutputReading['highlight']
  }
  function setSize(next: string) {
    sizePick = next
    size = next.toLowerCase() as ChatOutputReading['size']
  }
  function setWheel(next: string) {
    shared.wheelSelection = next.toLowerCase()
  }
  function setLamp(next: string) {
    lampChoice = next
  }
  function setLive(next: string) {
    livePick = next
  }

  let lastActive = $state(true)
  let lastPlayback = $state<typeof shared.playback>('paused')
  $effect(() => {
    const active = shared.active
    if (active !== lastActive) {
      lastActive = active
      if (lampChoice !== 'Selected' && lampChoice !== 'Pending') lampChoice = null
    }
  })
  $effect(() => {
    const playback = shared.playback
    if (playback !== lastPlayback) {
      lastPlayback = playback
      livePick = null
    }
  })
</script>

<div class="entry">
  {#if family === 'Label'}
    <Choices axis="Tone" values={tones} bind:value={tone} />
    <Switch id="LABEL-ID" label="ID" bind:checked={showId} />
    <ReadoutChrome omKeys={['Rule', 'Id']} bind:om />
    <div class="specimen">
      <Label text="GAIN" tone={toneValue} om={{ rule: om.Rule, id: (showId || om.Id) && '01' }} />
    </div>
  {:else if family === 'Binding'}
    <Choices axis="Input" values={['Key', 'Chord', 'Gamepad', 'MIDI']} bind:value={input} />
    <Choices axis="Face" values={faces} bind:value={face} />
    <ReadoutChrome omKeys={['Channel', 'Action']} bind:om />
    <div class="specimen">
      <Binding input={inputValue} face={faceValue} keys={bindingKeys}
        om={{ channel: om.Channel && 'CH 1', action: om.Action && 'CONFIRM' }} />
    </div>
  {:else if family === 'Value'}
    <Choices axis="Style" values={['Inverse', 'Plain', 'Accent']} bind:value={style} />
    <ReadoutChrome omKeys={['Prefix', 'Unit']} bind:om />
    <div class="specimen">
      <Value value={shared.gain} treatment={style.toLowerCase() as Treatment}
        om={{ prefix: om.Prefix && 'GAIN', unit: om.Unit && '%' }} />
    </div>
  {:else if family === 'Time'}
    <div class="time-format">
      <Choices axis="Format" values={['Clock', 'Relative', 'Elapsed', 'Remaining']} bind:value={format} />
    </div>
    <ReadoutChrome omKeys={['Label', 'Fraction']} bind:om />
    <div class="specimen">
      {#if format === 'Clock'}
        <Time format="clock" value={stamp} om={{ label: om.Label, fraction: om.Fraction }} />
      {:else}
        <Time format={format.toLowerCase() as 'relative' | 'elapsed' | 'remaining'} value={shared.playhead}
          om={{ label: om.Label, fraction: om.Fraction }} />
      {/if}
    </div>
  {:else if family === 'StateLamp'}
    <Choices axis="State" values={['On', 'Off', 'Selected', 'Pending']} bind:value={() => lamp, setLamp} />
    <ReadoutChrome omKeys={['Word', 'Elapsed']} bind:om />
    <div class="specimen">
      <StateLamp state={lamp.toLowerCase() as 'on' | 'off' | 'selected' | 'pending'}
        om={{ word: om.Word !== false, elapsed: om.Elapsed && 0 }} />
    </div>
  {:else if family === 'Scale'}
    <Choices axis="Layout" values={['Horizontal', 'Vertical']} bind:value={layout} />
    <Switch id="SCALE-DIVISIONS" label="DIVISIONS" bind:checked={divisions} />
    <ReadoutChrome omKeys={['Labels', 'Limits', 'Divisions']} bind:om />
    <div class="specimen">
      <Scale orientation={layout.toLowerCase() as 'horizontal' | 'vertical'}
        om={{ labels: om.Labels !== false, limits: om.Limits !== false, divisions: divisions || om.Divisions }} />
    </div>
  {:else if family === 'Grid'}
    <div data-catalog-axis="System">
      <Choices axis="System" values={['Cartesian', 'Polar']} bind:value={() => systemChoice, setSystem} />
    </div>
    <div data-catalog-axis="Display">
      <Choices axis="Display" values={['Grid', 'Coordinates', 'Both']} bind:value={() => displayChoice, setDisplay} />
    </div>
    <ReadoutChrome omKeys={['Axes', 'Center', 'Divisions', 'Point', 'Previous', 'Distance', 'Trail', 'System']} bind:om />
    <div class="specimen">
      {#if display === 'grid'}
        <Grid {system} display="grid" point={shared.point} previous={shared.previous} xRange={bounds} yRange={bounds}
          om={{ axes: om.Axes !== false, center: om.Center !== false, divisions: om.Divisions !== false,
            point: om.Point, previous: om.Previous, distance: om.Distance && 'radius', trail: om.Trail, system: om.System }} />
      {:else if display === 'coordinates'}
        <Grid {system} display="coordinates" point={shared.point} previous={shared.previous} xRange={bounds} yRange={bounds}
          om={{ axes: om.Axes !== false, center: om.Center !== false, divisions: om.Divisions !== false,
            point: om.Point, previous: om.Previous, distance: om.Distance && 'radius', trail: om.Trail, system: om.System }} />
      {:else}
        <Grid {system} display="both" point={shared.point} previous={shared.previous} xRange={bounds} yRange={bounds}
          om={{ axes: om.Axes !== false, center: om.Center !== false, divisions: om.Divisions !== false,
            point: om.Point, previous: om.Previous, distance: om.Distance && 'radius', trail: om.Trail, system: om.System }} />
      {/if}
    </div>
  {:else if family === 'Meter'}
    <Choices axis="Orientation" values={['Horizontal', 'Vertical']} bind:value={orientation} />
    <Choices axis="Fill" values={['Continuous', 'Segmented']} bind:value={fill} />
    <Switch id="METER-SEGMENTED" label="SEGMENTED" bind:checked={segmented} />
    <ReadoutChrome omKeys={['Scale', 'Threshold', 'Peak']} bind:om />
    <div class="specimen">
      <Meter value={shared.gain} aria-label="Gain level"
        orientation={orientation.toLowerCase() as 'horizontal' | 'vertical'}
        fill={(segmented || fill === 'Segmented') ? 'segmented' : 'continuous'}
        om={{
          scale: om.Scale !== false,
          threshold: om.Threshold === false ? undefined : 85,
          peak: om.Peak === false ? undefined : 90
        }} />
    </div>
    <Value value={shared.gain} om={{ unit: '%' }} />
  {:else if family === 'Sparkline'}
    <Choices axis="Plot" values={['Line', 'Stepped', 'Bars', 'Filled']} bind:value={plot} />
    <ReadoutChrome omKeys={['Window', 'Latest', 'Extrema']} bind:om />
    <div class="specimen">
      <Sparkline samples={shared.samples} plot={plot.toLowerCase() as 'line' | 'stepped' | 'bars' | 'filled'}
        om={{ window: om.Window && 10, latest: om.Latest !== false, extrema: om.Extrema }} />
    </div>
  {:else if family === 'MovementTrail'}
    <Choices axis="Path" values={['Fading', 'Solid']} bind:value={path} />
    <ReadoutChrome omKeys={['Grid', 'Points', 'Previous']} bind:om />
    <div class="specimen">
      <MovementTrail points={shared.points} path={path.toLowerCase() as 'fading' | 'solid'}
        om={{ grid: om.Grid, points: om.Points !== false, previous: om.Previous !== false }} />
    </div>
  {:else if family === 'Counter'}
    <Choices axis="Layout" values={['Inline', 'Stacked']} bind:value={stack} />
    <ReadoutChrome omKeys={['Remaining']} bind:om />
    <div class="specimen">
      <Counter current={counterCurrent} total={1000} layout={stack.toLowerCase() as 'inline' | 'stacked'}
        om={{ remaining: om.Remaining }} />
    </div>
  {:else if family === 'Delta'}
    <Choices axis="Layout" values={['Inline', 'Stacked']} bind:value={stack} />
    <ReadoutChrome omKeys={['Current']} bind:om />
    <div class="specimen">
      <Delta baseline={shared.baseline} current={shared.gain} layout={stack.toLowerCase() as 'inline' | 'stacked'}
        om={{ current: om.Current }} />
    </div>
  {:else if family === 'Panel'}
    <Choices axis="TitleStyle" values={['Tab', 'Caption']} bind:value={titleStyle} />
    <Switch id="PANEL-CONTENT" label="CONTENT" bind:checked={content} />
    <ReadoutChrome omKeys={['Content']} bind:om />
    <div class="specimen">
      <Panel title="PAN" titleStyle={titleStyle.toLowerCase() as 'tab' | 'caption'} om={{ content: content && om.Content !== false }}>
        <Value value={shared.point.x} treatment="plain" />
      </Panel>
    </div>
  {:else if family === 'Header'}
    <Choices axis="Style" values={['Inverse', 'Plain']} bind:value={treatment} />
    <ReadoutChrome omKeys={['Keys', 'Status', 'Readouts']} bind:om />
    <div class="specimen">
      <Header title="TOTEMUI" treatment={treatment.toLowerCase() as 'inverse' | 'plain'}
        om={{
          keys: om.Keys === false ? false : { keys },
          status: om.Status === false ? false : 'READY',
          readouts: om.Readouts === false ? false : { simulation: 15, motion: clock.fps }
        }} />
    </div>
  {:else if family === 'Status'}
    <Choices axis="Values" values={['Inverse', 'Plain', 'Accent']} bind:value={treatment} />
    <ReadoutChrome omKeys={['Footer']} bind:om />
    <div class="specimen">
      <Status items={parameters} treatment={treatment.toLowerCase() as Treatment}
        om={{ footer: om.Footer === false ? false : { rate: 122, depth: 49 } }} />
    </div>
  {:else if family === 'Chip'}
    <Choices axis="Style" values={['Inverse', 'Plain', 'Accent']} bind:value={chip} />
    <div class="specimen">
      <Chip label="GAIN" value="0.72" treatment={chip.toLowerCase() as Treatment} />
    </div>
  {:else if family === 'FrequencyTag'}
    <Choices axis="State" values={['Selected', 'Idle', 'Live']} bind:value={freq} />
    <ReadoutChrome omKeys={['Leader']} bind:om />
    <div class="specimen">
      <FrequencyTag frequency="120.10" state={freq.toLowerCase() as 'selected' | 'idle' | 'live'}
        om={{ leader: om.Leader !== false }} />
    </div>
  {:else if family === 'Marker'}
    <Choices axis="Shape" values={['Square', 'Tick', 'Dot', 'Diamond', 'Cross', 'Chevron', 'Plus', 'Rise', 'Outline', 'Bar', 'Peak', 'Cap']}
      bind:value={shape} columns={4} />
    <div class="specimen">
      <Marker shape={markerShape} />
    </div>
  {:else if family === 'EventLanes'}
    <Choices axis="Density" values={['Full', 'Sparse']} bind:value={density} />
    <ReadoutChrome omKeys={['Playhead', 'Labels']} bind:om />
    <div class="specimen">
      <EventLanes {tracks} window={[0, 60]} density={density.toLowerCase() as 'full' | 'sparse'}
        om={{ playhead: om.Playhead === false ? false : { at: shared.playhead }, labels: om.Labels !== false }} />
    </div>
  {:else if family === 'Playhead'}
    <Choices axis="Style" values={['Checker', 'Solid', 'Overlay']} bind:value={play} />
    <ReadoutChrome omKeys={['Now']} bind:om />
    <div class="specimen strip" style:--at={shared.playhead / 60 * 100}>
      <div class="reference" aria-hidden="true"></div>
      <div class="playhead-at">
        <Playhead treatment={play.toLowerCase() as 'checker' | 'solid' | 'overlay'} om={{ now: om.Now !== false }} />
      </div>
    </div>
  {:else if family === 'TimeAxis'}
    <Choices axis="Ticks" values={['None', 'Major']} bind:value={ticks} />
    <ReadoutChrome omKeys={['Clock']} bind:om />
    <div class="specimen">
      <TimeAxis elapsed={shared.playhead} span={60} ticks={ticks.toLowerCase() as 'none' | 'major'}
        om={{ clock: om.Clock && stamp }} />
    </div>
  {:else if family === 'Callout'}
    <Choices axis="Accent" values={['Neutral', 'Signal', 'Secondary']} bind:value={accent} />
    <Switch id="CALL-THIRD" label="THIRD" bind:checked={third} />
    <ReadoutChrome omKeys={['Third']} bind:om />
    <div class="specimen">
      <Callout accent={accent.toLowerCase() as 'neutral' | 'signal' | 'secondary'}
        lines={['SIG 35', 'SNR -7', 'DUR 6.9s']} om={{ third: third && om.Third !== false }} />
    </div>
  {:else if family === 'Live'}
    <Choices axis="State" values={['Live', 'Held', 'Offline']} bind:value={() => live, setLive} />
    <ReadoutChrome omKeys={['Word']} bind:om />
    <div class="specimen">
      <Live state={live.toLowerCase() as 'live' | 'held' | 'offline'} om={{ word: om.Word !== false }} />
    </div>
  {:else if family === 'WheelSlot'}
    <Choices axis="State" values={['Selected', 'Idle']} bind:value={slotState} />
    <Choices axis="Edge" values={['Square', 'Notched']} bind:value={edge} />
    <Switch id="WSLOT-PINNED" label="PINNED" bind:checked={pinned} />
    <ReadoutChrome omKeys={['Pinned']} bind:om />
    <div class="specimen">
      <WheelSlot label={slotItem.label} state={slotState.toLowerCase() as 'selected' | 'idle'}
        edge={edge.toLowerCase() as 'square' | 'notched'} om={{ pinned: pinned || om.Pinned }} />
    </div>
  {:else if family === 'IdeaWheel'}
    <Choices axis="Selection" values={['Fork', 'Expand', 'Reframe', 'Branch', 'Hold', 'Cut', 'Cite', 'Synth']}
      bind:value={() => wheelChoice, setWheel} />
    <ReadoutChrome omKeys={['Needle', 'Caption']} bind:om />
    <div class="specimen">
      <Direction showSlots={false} om={{ needle: om.Needle !== false, caption: om.Caption !== false }}
        bind:slot={() => directions.indexOf(slotItem) + 1, slot => shared.wheelSelection = directions[slot - 1].id} />
    </div>
  {:else if family === 'FaceKeys'}
    <Choices axis="Style" values={['Legend', 'Keys', 'Inline']} bind:value={faceStyle} />
    <div class="specimen">
      <FaceKeys title="TOTEMUI" keys={keys} layout={faceStyle.toLowerCase() as 'legend' | 'keys' | 'inline'} />
    </div>
  {:else if family === 'Scope'}
    <Choices axis="Sweep" values={['Scanning', 'Still']} bind:value={sweep} />
    <ReadoutChrome omKeys={['Tags', 'Range', 'Caption']} bind:om />
    <div class="specimen" use:dial.observe>
      <Scope angle={dial.angle} blips={targets} sweep={sweep.toLowerCase() as 'scanning' | 'still'}
        om={{ tags: om.Tags, rangeGrid: om.Range !== false, caption: om.Caption }} />
    </div>
  {:else if family === 'DataTag'}
    <Choices axis="State" values={['Selected', 'Idle', 'Pinned']} bind:value={tag} />
    <ReadoutChrome omKeys={['Value', 'Leader']} bind:om />
    <div class="specimen">
      <DataTag title="IDEA 05" value={85} state={tag.toLowerCase() as 'selected' | 'idle' | 'pinned'}
        om={{ value: om.Value !== false, leader: om.Leader !== false }} />
    </div>
  {:else if family === 'Blip'}
    <Choices axis="Kind" values={['Tick', 'Chevron', 'Cross', 'Plus', 'Dot', 'Diamond']} bind:value={kind} />
    <div class="specimen">
      <Blip kind={blipKind} />
    </div>
  {:else if family === 'Controls'}
    <Choices axis="Layout" values={['Panel', 'Inline']} bind:value={ctrl} />
    <div class="specimen">
      <Controls palette="GLACIER" motion={clock.fps + ' FPS'} variants={ctrl === 'Inline' ? 'PX 5' : 'PX 4'}
        layout={ctrl.toLowerCase() as 'panel' | 'inline'}>
        {#snippet motionControl()}<Fps />{/snippet}
      </Controls>
    </div>
  {:else if family === 'ChatOutput'}
    <div data-catalog-axis="Highlight">
      <Choices axis="Highlight" values={['Marker', 'Ink', 'Off']} bind:value={() => highlightChoice, setHighlight} />
    </div>
    <div data-catalog-axis="Size">
      <Choices axis="Size" values={['Reading', 'Compact']} bind:value={() => sizePick, setSize} />
    </div>
    <ReadoutChrome omKeys={['Header', 'Time', 'Streaming']} bind:om />
    <div class="chat specimen" class:reading={size === 'reading'}>
      <ChatOutput runs={response} {highlight} {size}
        om={{ header: om.Header === false ? false : 'TOTEMUI', time: om.Time === false ? false : 12, streaming: om.Streaming }} />
    </div>
  {/if}
</div>

<style>
  .entry, .specimen { display: grid; gap: 6px; justify-items: start; min-width: 0; max-width: 100%; }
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
  .time-format { min-width: 0; max-width: 100%; }
  .specimen :global([data-totem="FaceKeys"] .expanded) {
    width: max-content;
    max-width: 100%;
  }
  .specimen :global([data-totem="FaceKeys"] [data-part="legend"]) {
    overflow-wrap: normal;
    word-break: normal;
  }
  .strip { position: relative; width: 180px; min-height: 64px; }
  .reference { width: 180px; height: 8px; background: var(--tt-line, #333); }
  .playhead-at { position: absolute; top: 0; left: calc(var(--at) * 1%); transform: translateX(-50%); }
  .chat { width: min(392px, 100%); max-width: 100%; container-type: inline-size; }
  .chat.reading { width: min(768px, 100%); }
  .chat :global([data-totem="ChatOutput"]) { --tt-chat-width: min(392px, 100cqi); }
  .chat.reading :global([data-totem="ChatOutput"]) { --tt-chat-width: min(768px, 100cqi); }
</style>
