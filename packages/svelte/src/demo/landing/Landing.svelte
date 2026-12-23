<script lang="ts">
  import {
    Binding, Button, Callout, ChatOutput, Controls, Counter, DataTag, Delta, Encoder,
    EventLanes, Fader, FrequencyTag, Header, Label, Live, Marker, Meter, OptionRow,
    Panel, RangeSelector, Scope, Scrubber, Selector, Sparkline, StateLamp, Status,
    Stepper, Switch, TextInput, Time, TimeAxis, Transport, TriggerPad, Value,
    type FaceKeysReading, type Track, type TransportCommand
  } from '@totemui/svelte'
  import { prefersReducedMotion } from 'svelte/motion'
  import { SharedCatalog } from '../shared.svelte.js'
  import { directions, targets } from '../instrument/data.js'
  import Direction from '../instrument/Direction.svelte'
  import { clock, createSweep } from '../motion.svelte.js'
  import Fps from '../Fps.svelte'
  import Readme from './Readme.svelte'
  import Consoles from './consoles/Consoles.svelte'
  import SpiralPad from './SpiralPad.svelte'

  const shared = new SharedCatalog()
  const scales = [{ id:'1', label:'1×' }, { id:'2', label:'2×' }]
  let scale = $state('1')
  shared.loop = [8,28]
  shared.output = 92
  shared.playback = prefersReducedMotion.current ? 'paused' : 'playing'
  const sweep = createSweep(() => shared.active)
  const steps = 32
  const faces = ['blue', 'green', 'red', 'pink'] as const
  const keys: FaceKeysReading['keys'] = [
    { key: 'J', action: 'KICK', face: 'blue' }, { key: 'I', action: 'SNARE', face: 'green' },
    { key: 'L', action: 'HAT', face: 'red' }, { key: 'K', action: 'CUE', face: 'pink' }
  ]
  const shapes = ['square', 'diamond', 'tick', 'cross'] as const
  const patterns = [
    [0, 4, 8, 12, 14, 16, 20, 24, 28, 30],
    [4, 12, 20, 23, 28],
    Array.from({length:16}, (_,i) => 2*i+1),
    [2, 10, 18, 26, 31]
  ]
  const tracks = $state<Track[]>(patterns.map((times, i) => ({
    id: keys[i].key, label: ['KCK','SNR','HAT','CUE'][i],
    events: times.map(time => ({time, shape:shapes[i], tone:faces[i]}))
  })))
  const banks = ['A','B','C'].map(id => ({id, label:id}))
  const mix = $state([
    [88,46,74,56], [72,86,30,64], [30,64,48,90]
  ])
  let bank = $state('A')
  const channels = $derived(mix[banks.findIndex(item => item.id === bank)])
  const knobs = $state([{name:'MIX',value:76}, {name:'PAN',value:35}, {name:'RATE',value:62}])
  let frame = $state(0)
  let slot = $state(3)
  const pins = $state(directions.map((item, i) => i===2 || !!item.pinned))
  let looping = $state(true)
  let message = $state('')
  let last = $state('CUE  /  18.00')
  const wheel = $derived(directions.map((item,i) => ({...item, pinned:pins[i]})))
  const elapsed = $derived(Math.floor(shared.playhead))
  const peak = $derived(Math.max(...shared.samples))
  const total = $derived(tracks.reduce((sum,t) => sum + t.events.length,0))
  const levels = $derived(channels.map((volume,i) =>
    volume * shared.output / 100 * (.8 + .2*Math.sin(i*1.8 + frame)) * (knobs[0].value/100)
  ))
  const mixLevel = $derived(levels.reduce((sum,level) => sum+level,0)/levels.length)
  const history = $derived(shared.samples.map(n => Math.round(n * shared.output / 100)))
  const spectrum = $derived(Array.from({length:82}, (_,i) => {
    const d = (i - knobs[1].value * .8) / 7
    const envelope = .16 + .7*Math.exp(-d*d) + .3*Math.exp(-((d-4)**2))
    return shared.gain * envelope * (.82 + .28*Math.sin(i*3.2 + frame*.6))
  }))

  $effect(() => {
    if (prefersReducedMotion.current || !shared.active) return
    return clock.subscribe('readout', () => frame++)
  })
  $effect(() => {
    if (shared.playback !== 'playing') return
    return clock.subscribe('motion', ms => {
      const next = shared.playhead + ms * (knobs[2].value+1) / 32000
      const [start,end] = shared.loop
      if (looping && next < start) shared.playhead = start
      else if (looping && next >= end) shared.playhead = start + (next-end) % (end-start)
      else if (next >= steps) seek(steps)
      else shared.playhead = next
    })
  })

  function seek(value:number) {
    shared.playhead = Math.max(0,Math.min(steps,value))
    shared.playback = 'paused'
  }
  function command(action:TransportCommand) {
    if (action === 'play') {
      if (shared.playhead >= steps) shared.playhead = 0
      shared.playback = 'playing'
    } else if (action === 'stop') {
      shared.playhead = 0
      shared.playback = 'stopped'
    } else seek(shared.playhead + (action === 'back' ? -1 : action === 'forward' ? 1 : 0))
  }
  function hit(i:number) {
    const track = tracks[i]
    const time = Math.round(shared.playhead) % steps
    const exists = track.events.some(event => event.time === time)
    const events = exists ? track.events.filter(event => event.time !== time)
      : [...track.events,{time,shape:shapes[i],tone:faces[i]}]
    tracks[i] = {...track,events}
    last = keys[i].action + (exists ? '  −  ' : '  +  ') + String(time).padStart(2,'0')
    if (shared.playback !== 'playing') shared.playhead = (time+1) % steps
  }
  function shortcut(e: KeyboardEvent) {
    if (e.defaultPrevented || e.repeat || e.metaKey || e.altKey || e.ctrlKey || e.isComposing ||
        e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return
    const i = keys.findIndex(k => k.key === e.key.toUpperCase())
    if (i >= 0) hit(i)
  }
  function addNote() {
    if (!message.trim()) return
    last = message.trim()
    message = ''
  }
</script>

<svelte:window onkeydown={shortcut}/>
<svelte:head><title>TOTEMui</title></svelte:head>

<main style:--demo-scale={scale}>
  <header class="line">
    <div class="wordmark"><Value value="TOTEMui" /></div>
    <div class="line marks" aria-hidden="true">
      <Marker shape="cross" tone="blue"/><Marker shape="rise" tone="green"/>
      <Marker shape="diamond" tone="red"/><Marker shape="outline" tone="pink"/>
    </div>
    <nav class="line">
      <a href="#catalog">CATALOG</a>
      <a href="#recipes">RECIPES</a>
      <a href="#parallax">PARALLAX</a>
      <a href="https://www.figma.com/design/tuosG9NRmJjFBGFJ4oTAMQ" rel="noopener">FIGMA</a>
      <a href="https://github.com/iltimasd/totemui" rel="noopener">GITHUB</a>
    </nav>
    <div class="line settings">
      <Selector label="Demo magnification" options={scales} bind:value={scale}/>
      <Controls palette="" motion={clock.fps+' FPS'} variants="" layout="inline">
        {#snippet motionControl()}
          <div class="fps">
            <Fps />
            <span aria-hidden="true"><Marker shape="chevron" tone="paper"/></span>
          </div>
        {/snippet}
      </Controls>
    </div>
  </header>

  <div class="stage">
    <div class="field">
      <section class="levels stack" aria-label="Levels">
        <Fader label="GAIN" bind:value={() => shared.gain,shared.setGain}
          om={{label:{tone:'blue',om:{rule:true}}, value:{om:{unit:'%'}}, scale:true,
            history:{samples:shared.samples, min:0, max:100, plot:'filled'}}} />
        <Meter value={shared.gain} om={{peak,threshold:85,scale:false}} />
        <div class="line spread">
          <Value value={peak} treatment="accent" om={{prefix:'PEAK'}}/>
          <Delta current={shared.gain} baseline={shared.baseline} />
        </div>
      </section>

      <section class="sequence stack" aria-label="Sequence">
        <div class="line spread">
          <Live state={shared.liveFromPlayback}/>
          <Time value={shared.playhead} format="elapsed"/>
        </div>
        <EventLanes {tracks} window={[0,steps]} om={{playhead:{at:shared.playhead}}}/>
        <TimeAxis elapsed={shared.playhead} span={steps} ticks="major" />
      </section>

      <section class="play stack" aria-label="Playback">
        <Transport label="Playback" position={shared.playhead} playback={shared.playback} duration={steps} oncommand={command}/>
        <Scrubber label="Seek" duration={steps} bind:value={() => shared.playhead,seek}
          om={{markers:[{time:4,shape:'diamond'},{time:20,shape:'dot'}]}}/>
        <RangeSelector label="Loop range" max={steps} minSpan={1} bind:value={shared.loop} om={{endpoints:true}}/>
        <div class="line spread">
          <Switch label="LOOP" bind:checked={looping} om={{label:true}}/>
          <Counter current={total} total={steps * tracks.length}/>
        </div>
      </section>

      <section class="mix stack" aria-label="Mixer">
        <div class="line">
          <Selector label="Bank" options={banks} bind:value={bank}/>
          <Label text="BANK" tone="muted"/>
        </div>
        <div class="line bank">
          {#each channels as volume,i}
            <div class="channel">
              <Label text={'0'+(i+1)} tone={faces[i]} />
              <div class="line pair">
                <Fader label={'Channel '+(i+1)} orientation="vertical" bind:value={channels[i]}/>
                <Meter aria-label={'Output '+(i+1)} orientation="vertical" fill="segmented"
                  value={levels[i]}
                  om={false} style={i === 0 ? undefined : '--tt-blue:var(--tt-'+faces[i]+')'}/>
              </div>
              <Value value={volume} treatment="plain"/>
            </div>
          {/each}
        </div>
      </section>

      <section class="knobs line" aria-label="Parameters">
        {#each knobs as knob,i}
          <Encoder label={knob.name} bind:value={knob.value}
            om={{label:{tone:faces[i+1]},value:true}}/>
        {/each}
      </section>

      <section class="radar" aria-label="Scope" use:sweep.observe>
        <div class="dial">
          <Scope blips={[...targets.slice(0,4),{id:'xy',point:shared.point,kind:'diamond',tone:'pink'}]}
            sweep={shared.active?'scanning':'still'} angle={sweep.angle} />
        </div>
        <div class="scan line">
          <Switch label="SCAN" bind:checked={shared.active} />
          <StateLamp state={shared.active?'on':'off'}/>
        </div>
        <div class="tag-x"><DataTag title="X PAN" value={shared.point.x}/></div>
        <div class="tag-y"><DataTag title="Y TILT" value={shared.point.y} state="pinned"/></div>
      </section>

      <section class="position" aria-label="Position">
        <SpiralPad {shared} grid={{om:{quadrants:true}}}/>
      </section>

      <section class="wheel stack" aria-label="Idea wheel">
        <Direction items={wheel} bind:slot/>
        <div class="line">
          <Stepper label="Slot" min={1} max={8} bind:value={slot}/>
          <OptionRow name="PIN" bind:selected={pins[slot-1]}/>
        </div>
      </section>

      <section class="spectrum stack" aria-label="Spectrum">
        <Sparkline samples={spectrum} min={0} max={100} plot="bars" om={{latest:false}}/>
        <div class="line spread">
          <FrequencyTag frequency="134.95" state="idle"/>
          <FrequencyTag frequency={(110 + knobs[1].value*.32).toFixed(2)} state="live"/>
        </div>
      </section>
      <section class="values stack" aria-label="Parameter readings">
        <Panel title="LEVELS">
          <Status items={knobs.map(k => ({label:k.name,value:k.value}))} treatment="accent"/>
        </Panel>
        <Sparkline samples={history} plot="stepped" min={0} max={100} om={false}/>
      </section>
      <section class="stereo stack" aria-label="Stereo levels">
        {#each [100-knobs[1].value,knobs[1].value] as pan,i}
          <div class="line">
            <Label text={i?'R':'L'} tone={i?'pink':'green'}/>
            <Meter aria-label={i?'Right':'Left'} fill="segmented" value={mixLevel*Math.sqrt(pan/50)} om={false}
              style={i?'--tt-blue:var(--tt-pink)':'--tt-blue:var(--tt-green)'}/>
          </div>
        {/each}
      </section>
      <div class="timing"><Callout accent="secondary" lines={['STEP '+elapsed,'IN '+shared.loop[0],'OUT '+shared.loop[1]]}/></div>

      <section class="pads line" aria-label="Triggers">
        {#each keys as key,i}
          <div class="pad">
            <TriggerPad action={key.action} onhit={() => hit(i)}/>
            <Binding input="key" keys={[key.key]} face={key.face}/>
          </div>
        {/each}
      </section>
      <div class="readings">
        <Header title="MIX / {bank}" om={{keys:{keys},status:'CH 01 – 04',readouts:{simulation:4,motion:clock.fps}}}/>
      </div>
      <section class="output stack" aria-label="Output">
        <Fader label="OUT" bind:value={shared.output} om={{label:true,value:true}}/>
        <Meter fill="segmented" value={shared.output} om={{scale:false}}/>
      </section>
      <section class="note stack" aria-label="Notes">
        <TextInput label="Note" placeholder="NOTE" bind:value={message} maxlength={18}
          onkeydown={e => {if (e.key==='Enter' && !e.isComposing) addNote()}}/>
        <div class="line spread">
          <ChatOutput size="compact" highlight="ink" runs={[{text:last,highlight:'green'}]}/>
          <Button action="SET" disabled={!message.trim()} onclick={addNote}/>
        </div>
      </section>
    </div>
  </div>
  <Readme />
</main>

<Consoles />

<style>
  :global(body) { margin:0; background:var(--tt-ink); }
  main {
    box-sizing:border-box; width:calc(716px * var(--demo-scale) + 12px); max-width:100%; margin:auto;
    padding:8px 6px; font:11px/13px var(--tt-font); color:var(--tt-paper); letter-spacing:1px;
    -webkit-font-smoothing:none; --tt-label-tracking:1px; --tt-chat-width:175px; --tt-option-width:62px;
  }
  .line { display:flex; gap:4px; align-items:center; }
  .spread { justify-content:space-between; width:100%; }
  .stack { display:flex; flex-direction:column; gap:2px; align-items:flex-start; }
  header { margin-bottom:7px; flex-wrap:wrap; }
  .wordmark { zoom:2; }
  nav { margin-left:6px; }
  a { color:inherit; text-decoration:none; }
  a:hover,a:focus-visible { color:var(--tt-blue); }
  .settings { margin-left:auto; gap:8px; }
  .settings :global([data-part="inline"]) { display:flex; height:auto; padding:0; gap:0; }
  .fps { position:relative; display:flex; }
  .fps :global(select) {
    height:27px; padding:1px 27px 0 8px; border-radius:0;
    background:var(--tt-blue); color:var(--tt-ink); font-size:13px;
  }
  .fps :global(select:hover), .fps :global(select:focus-visible) { background:var(--tt-paper); }
  .fps :global(select:focus-visible) { outline-offset:2px; }
  .fps span {
    display:flex; position:absolute; right:10px; top:9px; transform:rotate(90deg);
    --tt-paper:var(--tt-ink); pointer-events:none;
  }
  .stage { zoom:var(--demo-scale); container:stage / inline-size; }
  .levels { width:182px; }
  .sequence { width:200px; }
  .play { width:182px; }
  .bank { gap:4px; align-items:flex-start; }
  .channel,.pad { display:grid; justify-items:center; gap:2px; }
  .pair { gap:1px; }
  .knobs { gap:5px; }
  .wheel { align-items:center; }
  .pads { gap:0; align-items:flex-start; }
  .radar { display:grid; grid-template-columns:128px auto; gap:3px 6px; align-items:center; }
  .dial { grid-row:1 / 4; clip-path:inset(1px); }
  .scan { grid-column:2; grid-row:3; }
  .tag-x { grid-column:2; grid-row:1; }
  .tag-y { grid-column:2; grid-row:2; }
  .readings { --tt-gap:4px; }

  @container stage (width >= 406px) {
    .field { position:relative; margin-inline:auto; height:520px; }
    .field > * { position:absolute; }
    .levels   { left:0; top:0; }
    .sequence { left:188px; top:0; }
    .play     { left:394px; top:0; }
    .mix      { right:0; top:0; }
    .knobs    { left:0; top:161px; }
    .radar    { left:188px; top:133px; }
    .position { left:448px; top:144px; }
    .wheel    { left:180px; top:267px; }
    .spectrum { left:5px; top:262px; }
    .values   { left:0; top:390px; }
    .stereo   { left:421px; top:279px; }
    .timing   { right:18px; top:247px; }
    .pads     { right:0; top:309px; }
    .readings { right:22px; top:398px; }
    .output   { left:0; top:332px; }
    .note     { left:462px; top:440px; }
  }
  @container stage (582px <= width < 714px) {
    .field    { max-width:600px; height:666px; }
    .mix      { top:280px; }
    .position { left:auto; right:16px; top:146px; }
    .stereo   { left:200px; top:497px; }
    .pads     { left:0; right:auto; top:529px; }
    .readings { left:20px; right:auto; top:618px; }
    .note     { left:260px; top:537px; }
    .timing   { right:0; top:540px; }
  }
  @container stage (406px <= width < 582px) {
    .field    { max-width:438px; height:949px; }
    .sequence { left:auto; right:8px; }
    .stereo   { left:auto; right:15px; top:131px; }
    .radar    { left:auto; right:0; top:165px; }
    .play     { left:0; top:332px; }
    .output   { left:auto; right:23px; top:299px; }
    .values   { left:auto; right:31px; top:356px; }
    .wheel    { left:0; top:483px; }
    .position { left:auto; right:5px; top:490px; }
    .timing   { right:30px; top:636px; }
    .mix      { top:709px; }
    .pads     { left:0; right:auto; top:713px; }
    .readings { left:20px; right:auto; top:805px; }
    .note     { left:4px; top:856px; }
  }
  @media(max-width:727px) {
    .marks { display:none; }
    header { margin-bottom:10px; }
  }
  @container stage (width < 406px) {
    .field { display:flex; flex-wrap:wrap; align-items:center; justify-content:center; gap:4px; }
    .radar { margin-inline:2px; }
    .levels { order:-6; }
    .mix { order:-5; }
    .sequence { order:-4; }
    .position { order:-3; }
    .play { order:-2; }
    .spectrum { order:-1; }
  }
  @container stage (330px <= width < 406px) {
    .field { margin:auto; max-width:372px; justify-content:space-between; row-gap:5px; }
    .levels { align-self:flex-start; margin-top:3px; }
    .output { order:-5; margin:-62px auto 0 0; }
    .sequence { width:200px; }
    .position { order:-4; margin-top:6px; }
    .knobs { order:-3; }
    .spectrum { order:-3; }
    .radar { margin:6px auto; }
    .timing { order:-2; }
    .pads,.note { margin-inline:auto; }
    .readings { order:1; margin-left:auto; }
  }
  @container stage (width < 330px) {
    .levels { margin-right:auto; }
    .sequence { margin-left:auto; }
    .position { order:-5; }
    .output { order:-4; }
    .spectrum { order:0; }
    .play { margin-right:auto; }
    .radar { order:-2; }
  }
  @container stage (width < 256px) {
    .field { overflow-x:auto; justify-content:safe center; }
    .field > * { flex-shrink:0; }
  }
</style>
