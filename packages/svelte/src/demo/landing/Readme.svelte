<script lang="ts">
  import projectReadme from '../../../../../README.md?raw'
  import source from '../../../README.md?raw'
  import {
    Binding, Counter, Delta, Encoder, Fader, FrequencyTag, Label, Layer, Live, Marker,
    Meter, OptionRow, ParallaxContext, Scale, Scope, Sparkline, StateLamp, Stepper, Switch,
    TriggerPad, Value, type Face
  } from '@totemui/svelte'
  import { projectLinks, SharedCatalog } from '../shared.svelte.js'
  import { clock, createSweep } from '../motion.svelte.js'
  import { targets } from '../instrument/data.js'
  import Tracking from '../instrument/Tracking.svelte'
  import Direction from '../instrument/Direction.svelte'
  import SpiralPad from './SpiralPad.svelte'
  import Code from './Code.svelte'

  // Add ports to the Community table in the repository README.
  const community = projectReadme.split(/^## Community$/m)[1]?.split(/^## /m)[0] ?? ''
  const ports = Array.from(
    community.matchAll(/\[`([^`]+)`\]\((https:\/\/[^)]+)\)\s*\|\s*([^|\n]+?)\s*\|/g),
    ([, repo, href, target]) => ({ repo, href, target })
  )

  const shared = new SharedCatalog()
  const sweep = createSweep(() => true)
  const wave = $derived(Array.from({length:165}, (_, i) =>
    shared.gain * (Math.sin(i * .15) + .25*Math.sin(i * .45))))
  const peak = $derived(Math.max(...shared.samples))
  const notes = [
    { midi:'C1', button:'Cross', face:'blue', action:'KICK' },
    { midi:'D1', button:'Triangle', face:'green', action:'SNARE' },
    { midi:'F#1', button:'Circle', face:'red', action:'HAT' },
    { midi:'A1', button:'Square', face:'pink', action:'TOM' }
  ] as const
  let counts = $state(notes.map(() => 0))
  let grid = $state(true)
  let trail = $state(true)
  let coordinates = $state(true)
  let details = $state(true)

  const terms: Record<string, Face> = {
    'UI instrumentation': 'blue', 'MIDI controller': 'green', DualSense: 'pink',
    'Optionally Maximal Readouts': 'red', 'Optionally Maximal': 'pink', OM: 'pink',
    'level of detail': 'pink', HUD: 'red',
    Signals: 'blue', inputs: 'blue', Readouts: 'green', outputs: 'green',
    OMRO: 'red', standalone: 'green'
  }
  const marker = new Set(['UI instrumentation', 'Optionally Maximal', 'Signals', 'Readouts', 'OMRO'])
  const termPattern = new RegExp(`\\b(${Object.keys(terms).join('|')})\\b`)

  // Use the README's prose directly. Each sentence of the opening sections has a matching live
  // example below; the sections after them (quickstart, license) render as notes and code.
  const examples = [
    [instruments, controllers],
    [density, options, hud],
    [categories, inputOutput, optionalParts, parts, standalone, motion]
  ]
  const sections = source.trim().split(/^#+[ \t]+/m).filter(Boolean).map((block, i) => {
    const [title, ...lines] = block.trim().split(/\r?\n/)
    const body = lines.join('\n').trim()
    if (i < examples.length) return { title, sentences: body.split(/\n\s*\n|(?<=\.)\s+(?=[A-Z])/), notes: [] }
    const notes = body.split(/^(```[^\n]*\n[\s\S]*?^```)$/m).flatMap(part => {
      const fence = part.match(/^```([^\n]*)\n([\s\S]*?)\n?```$/)
      if (fence) return [{ code: true, lang: fence[1].trim(), text: fence[2] }]
      return part.split(/\n\s*\n/).map(text => text.trim()).filter(Boolean).map(text => ({ code: false, lang: '', text }))
    })
    return { title, sentences: [], notes }
  })
</script>

{#snippet instruments()}
  <div use:sweep.observe>
    <Scope blips={targets} angle={sweep.angle} />
  </div>
  <div class="stack">
    <Sparkline samples={wave} min={-100} max={100} om={false}/>
    <FrequencyTag frequency="440.00" state="live"/>
  </div>
  <div class="stack">
    <Fader label="GAIN" bind:value={() => shared.gain,shared.setGain}
      om={{label:true,value:true,scale:true}}/>
    <Meter value={shared.gain} om={{peak,scale:false}}/>
  </div>
{/snippet}

{#snippet controllers()}
  <div class="bindings">
    <Label text="MIDI" tone="muted"/>
    {#each notes as note}
      <Binding input="midi" keys={[note.midi]} face={note.face}/>
    {/each}
    <Label text="DUALSENSE" tone="muted"/>
    {#each notes as note}
      <Binding input="gamepad" keys={[note.button]} face={note.face}/>
    {/each}
    <Label text="PAD" tone="muted"/>
    {#each notes as note,i}
      <TriggerPad action={note.action} onhit={() => counts[i]++}/>
    {/each}
    <Label text="HITS" tone="muted"/>
    {#each counts as count}
      <Value value={count} treatment={count ? 'inverse' : 'plain'}/>
    {/each}
  </div>
{/snippet}

{#snippet density()}
  <Fader label="Gain" bind:value={() => shared.gain,shared.setGain}/>
  <Fader label="GAIN" bind:value={() => shared.gain,shared.setGain}
    om={{label:true,value:{om:{unit:'%'}},scale:true}}/>
  <Fader label="GAIN" bind:value={() => shared.gain,shared.setGain}
    om={{label:true,value:{om:{unit:'%'}},scale:true,history:{samples:shared.samples,plot:'filled'},
      delta:{baseline:50},peak}}/>
{/snippet}

{#snippet options()}
  <div class="toggles">
    <OptionRow name="GRID" bind:selected={grid}/>
    <OptionRow name="TRAIL" bind:selected={trail}/>
    <OptionRow name="COORDINATES" bind:selected={coordinates}/>
  </div>
  <SpiralPad {shared} {grid} {trail} {coordinates}/>
{/snippet}

{#snippet hud()}
  <div class="hud">
    <Direction/>
    <Tracking/>
  </div>
{/snippet}

{#snippet categories()}
  <div class="stack">
    <Label text="SIG" tone="blue" om={{rule:true}}/>
    <Fader label="Signal gain" bind:value={() => shared.gain,shared.setGain}/>
  </div>
  <span class="flow"><Marker shape="chevron" tone="paper"/></span>
  <div class="stack">
    <Label text="RO" tone="green" om={{rule:true}}/>
    <Meter value={shared.gain} fill="segmented" om={false}/>
  </div>
{/snippet}

{#snippet inputOutput()}
  <div class="pair">
    <Switch label="Monitor" bind:checked={shared.active}/>
    <Marker shape="chevron" tone="green"/>
    <StateLamp state={shared.active?'on':'off'}/>
    <Stepper label="Step" bind:value={shared.step} min={1} max={16}/>
    <Marker shape="chevron" tone="pink"/>
    <Counter current={shared.step} total={16}/>
    <Encoder label="Mix" bind:value={shared.output}/>
    <Marker shape="chevron" tone="blue"/>
    <Value value={shared.output} om={{unit:'%'}}/>
  </div>
{/snippet}

{#snippet optionalParts()}
  <OptionRow name="OM" bind:selected={details}/>
  <Fader label="GAIN" bind:value={() => shared.gain,shared.setGain}
    om={details && {label:true,value:true,scale:true,history:{samples:shared.samples,plot:'stepped'}}}/>
  <Meter value={shared.gain} om={details && {peak,scale:{om:{labels:true}}}}/>
{/snippet}

{#snippet parts()}
  <Label text="GAIN" tone="blue"/>
  <Value value={shared.gain}/>
  <Scale/>
  <Sparkline samples={shared.samples} plot="stepped" om={false}/>
{/snippet}

{#snippet standalone()}
  <div class="stack">
    <Label text="GAIN" tone="muted"/>
    <Value value={shared.gain} om={{unit:'%'}}/>
    <Delta current={shared.gain} baseline={50}/>
  </div>
  <Sparkline samples={shared.samples} plot="filled" om={{extrema:true,latest:false}}/>
  <div class="stack">
    <Live state={shared.active?'live':'held'}/>
    <Meter value={shared.active ? shared.gain : 0} om={{peak,scale:false}}/>
  </div>
{/snippet}

{#snippet motion()}
  <div class="parallax-demo">
    <ParallaxContext {clock} travel={4}>
      <Layer d={-1}>
        <div class="backdrop"></div>
      </Layer>
      <div class="stack">
        <Label text="GAIN" tone="muted"/>
        <Value value={shared.gain} om={{unit:'%'}}/>
      </div>
      <Layer d={1} interactive>
        <Meter value={shared.gain} om={{peak,scale:false}}/>
      </Layer>
    </ParallaxContext>
  </div>
{/snippet}

<article>
  {#each sections as section, i}
    {#if i === 0}
      <h1>{section.title}</h1>
    {:else}
      <h2>{section.title}</h2>
    {/if}
    {#each section.sentences as sentence,j}
      {@const example = examples[i]?.[j]}
      <p>
        {#each sentence.split(termPattern) as part}
          {#if terms[part]}
            <mark class:marker={marker.has(part)} style:--face="var(--tt-{terms[part]})">{part}</mark>
          {:else}
            {part}
          {/if}
        {/each}
      </p>
      {#if example}
        <figure><div class="example">{@render example()}</div></figure>
      {/if}
    {/each}
    {#each section.notes as note}
      {#if note.code}
        <Code code={note.text} lang={note.lang} />
      {:else}
        <p class="note">{note.text}</p>
      {/if}
    {/each}
  {/each}
  <nav class="actions" aria-label="TOTEMui resources">
    <a class="catalog" href="#catalog">EXPLORE CATALOG <Marker shape="chevron" tone="blue"/></a>
    <a href={projectLinks.github} style:--accent="var(--tt-green)">GITHUB <Marker shape="chevron" tone="green"/></a>
    <a href={projectLinks.figma} style:--accent="var(--tt-pink)">FIGMA <Marker shape="chevron" tone="pink"/></a>
  </nav>
</article>

<section class="community" aria-labelledby="community-title">
  <h2 id="community-title">Community ports</h2>
  <ul>
    {#each ports as port (port.href)}
      <li><a href={port.href} title={port.repo}>{port.target}</a></li>
    {/each}
  </ul>
</section>

<style>
  article {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, min(100%, 68ch)) minmax(0, 1fr);
    box-sizing: border-box;
    width: 100%;
    max-width: calc(68ch * var(--demo-scale));
    margin: 4rem auto 0;
    padding-inline: clamp(0px, calc(1.25rem - 2vw), 1rem);
    font: 1rem/1.65 var(--tt-font);
    letter-spacing: normal;
    -webkit-font-smoothing: auto;
    overflow-wrap: anywhere;
    color: #c6c6ca;
  }
  article > :global(*) { grid-column: 2; min-width: 0; max-width: 100%; }
  h1, h2 {
    margin: 0;
    color: var(--tt-paper);
    font-weight: 400;
    line-height: 1.25;
    text-wrap: balance;
  }
  h1 { font-size: clamp(1.75rem, 5vw, 2.125rem); margin-bottom: 1.25rem; }
  h2 { font-size: clamp(1.25rem, 3.5vw, 1.5rem); margin: 3.5rem 0 1rem; }
  p { margin: 0; text-wrap: pretty; }
  p.note + p.note { margin-top: 1rem; }
  :global(article pre + p.note) { margin-top: 1rem; }
  mark { background: transparent; color: var(--face); }
  mark.marker {
    display: inline-block;
    max-width: 100%;
    line-height: 1.25;
    color: var(--tt-ink);
    background: var(--face);
    box-shadow: 2px 0 var(--face), -2px 0 var(--face);
  }
  .actions {
    display: grid;
    grid-template-columns: 1fr 1fr;
    column-gap: 1rem;
    width: min(100%, 18rem);
    margin: 3.5rem auto 0;
  }
  .actions a {
    --accent: var(--tt-blue);
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    color: var(--tt-paper);
    font-size: .875rem;
    letter-spacing: 1px;
    text-decoration: none;
  }
  .actions a::before, .actions a::after {
    content: '';
    flex: none;
    width: 6px;
    height: 20px;
    border-block: 1px solid var(--accent);
  }
  .actions a::before { margin-right: auto; border-left: 1px solid var(--accent); }
  .actions a::after { margin-left: auto; border-right: 1px solid var(--accent); }
  .actions .catalog {
    grid-column: 1 / -1;
    gap: 10px;
    font-size: clamp(1rem, 6vw, 1.25rem);
  }
  .actions .catalog::before, .actions .catalog::after { width: 10px; height: 26px; border-width: 2px; }
  .catalog :global([data-totem=Marker]) { zoom: 2; }
  .actions a:hover, .actions a:focus-visible { color: var(--accent); }
  a:focus-visible { outline: 1px solid; outline-offset: 2px; }
  .community, .community ul {
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    column-gap: 1rem;
  }
  .community { max-width: 44rem; margin: 1.5rem auto 3rem; }
  .community h2 { color: var(--tt-muted); margin: 0; font: inherit; text-transform: uppercase; }
  .community ul { list-style: none; margin: 0; padding: 0; }
  .community a {
    display: flex;
    align-items: center;
    min-height: 36px;
    color: #b6b5bc;
    font-size: .8125rem;
    -webkit-font-smoothing: auto;
    letter-spacing: normal;
    text-decoration-color: var(--tt-line);
    text-underline-offset: 4px;
  }
  .community a:hover, .community a:focus-visible { color: var(--tt-blue); text-decoration-color: currentColor; }
  @media (pointer: coarse) { .community a { min-height: 44px; } }
  figure {
    grid-column: 1 / -1;
    box-sizing: border-box;
    width: 100%;
    max-width: 100%;
    margin: calc(1.5rem / var(--demo-scale)) 0 calc(2.5rem / var(--demo-scale));
    zoom: var(--demo-scale);
    container: example / inline-size;
  }
  .example,.hud {
    display:flex;
    flex-wrap:wrap;
    align-items:center;
    justify-content:center;
  }
  .example {
    gap: 20px 32px;
    --tt-option-width: 64px;
    font: 11px/13px var(--tt-font);
    letter-spacing: 1px;
    color:var(--tt-paper);
  }
  .stack { display:grid; gap:6px; justify-items:start; }
  .parallax-demo { width:min(220px,100%); }
  .parallax-demo .stack { position:relative; }
  .parallax-demo :global(.parallax) {
    position:relative; min-height:72px; padding:10px; box-sizing:border-box;
  }
  .parallax-demo :global([data-parallax-layer]:not([data-interactive])) { position:absolute; inset:0; }
  .parallax-demo :global([data-interactive]) { position:relative; }
  .backdrop {
    position:absolute; inset:0; border:1px solid var(--tt-line);
    background:
      linear-gradient(var(--tt-line) 1px, transparent 1px) 0 0 / 12px 12px,
      linear-gradient(90deg, var(--tt-line) 1px, transparent 1px) 0 0 / 12px 12px;
    opacity:.4;
  }
  .bindings,.pair { display:grid; align-items:center; justify-items:center; }
  .bindings { grid-template-columns:auto repeat(4,64px); gap:6px 10px; }
  .bindings > :global([data-totem=Label]) { justify-self:start; }
  .pair { grid-template-columns:repeat(3,auto); gap:12px 24px; }
  .toggles { --tt-option-width:128px; display:grid; }
  @container example (width < 433px) {
    .example:has(.flow) { flex-direction:column; gap:10px; }
    .flow { transform:rotate(90deg); }
    .example { gap:16px 10px; }
    .bindings { grid-template-columns:repeat(4,64px); gap:4px; }
    .bindings > :global([data-totem=Label]) { grid-column:1/-1; margin-top:8px; }
    .pair { column-gap:12px; }
    .hud { width:100%; }
  }
  @container example (width < 270px) {
    .example { overflow-x:auto; justify-content:safe center; }
    .example > :global(*), .hud > :global(*) { flex-shrink:0; }
    .hud { justify-content:safe center; }
  }
</style>
