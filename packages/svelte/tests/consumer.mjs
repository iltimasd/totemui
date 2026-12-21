import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from 'playwright'
import { build } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'

const ui = join(import.meta.dirname, '..')
const root = mkdtempSync(join(ui, '.consumer-'))
const write = (file, text) => writeFileSync(join(root, file), text)
// Workspaces hoist tools to the monorepo root.
const bin = name => [join(ui, 'node_modules/.bin', name), join(ui, '../../node_modules/.bin', name)].find(existsSync)
const readme = readFileSync(join(ui, 'README.md'), 'utf8')
const fence = lang => readme.match(new RegExp('^```' + lang + '\\n([\\s\\S]*?)\\n```$', 'm'))[1]
let browser
try {
  // Use the actual tarball, with the workspace supplying the peer dependency.
  const archive = execFileSync('npm', [
    'pack', '--offline', '--cache', join(root, 'cache'), '--loglevel=error', '--ignore-scripts', '--pack-destination', root
  ], { cwd: ui, encoding: 'utf8' }).trim()
  const pkg = join(root, 'node_modules/@totemui/svelte')
  mkdirSync(pkg, { recursive: true })
  execFileSync('tar', ['-xf', join(root, archive), '--strip-components=1', '-C', pkg])
  write('package.json', '{"type":"module"}')
  write('tsconfig.json', JSON.stringify({
    compilerOptions: { strict: true, moduleResolution: 'bundler', module: 'esnext', target: 'es2022', skipLibCheck: true },
    include: ['*.svelte']
  }))
  write('App.svelte', `<script lang="ts">
  import { Label, Marker, Scale, Value, Meter, Fader, Delta, StateLamp, Button, Switch, Selector, OptionRow } from '@totemui/svelte'
  import { Binding, Counter, DataTag, Encoder, FaceKeys, Live, Sparkline, Stepper, Time, TriggerPad } from '@totemui/svelte'
  import { Playhead, TimeAxis, EventLanes, ChatOutput, Scrubber, RangeSelector, Transport, TextInput, type Interval } from '@totemui/svelte'
  import { Callout, Grid, MovementTrail, Panel, XYPad, type Point, type AxisRange } from '@totemui/svelte'
  import { Chip, WheelSlot, Blip, Header, Status, Controls, FrequencyTag, IdeaWheel, Scope, type WheelItem, type ScopeBlip, type BlipKind } from '@totemui/svelte'
  import '@totemui/svelte/theme.css'
  let gain = $state(70)
  let active = $state(true)
  let include = $state(false)
  let source = $state('in')
  let hits = $state(0)
  let position = $state(12)
  let range = $state<Interval>([3,24])
  let input = $state('Test')
  const axis: AxisRange = { min: -16, max: 16 }
  const items: WheelItem[] = ['N','NE','E','SE','S','SW','W','NW'].map(id => ({id,label:id}))
  const kind: BlipKind = 'cross'
  let point = $state<Point>({ x: 12, y: 5 })
</script>
<Label text="Gain" />
<Marker shape="diamond" />
<Scale />
<Value value={gain} />
<Meter value={gain} />
<Fader label="Gain" bind:value={gain} om={{delta:{baseline:50},history:{samples:[50,gain]}}} />
<Delta baseline={50} current={gain} om={{ current:true }} />
<StateLamp state={active ? 'on' : 'off'} />
<Button action="Clear" onclick={() => gain = 0} />
<Switch label="Listen" bind:checked={active} om={{ label:true, state:true }} />
<OptionRow name="Include" bind:selected={include} />
<Selector label="Source" bind:value={source} options={[{id:'in',label:'Input'},{id:'out',label:'Output'}]}>
  {#snippet option(item, selected)}<Marker shape={selected ? 'diamond' : 'square'} />{item.label}{/snippet}
</Selector>
<Binding input="gamepad" keys={['Triangle']} face="green" />
<Counter current={hits} total={10} om={{remaining:true}} />
<DataTag title="GAIN" value={gain} />
<Encoder label="Encoder" bind:value={gain} />
<FaceKeys keys={[{key:'K', action:'HIT', face:'green'}]} />
<Live state={active ? 'live' : 'offline'} />
<Sparkline samples={[50,gain]} plot="filled" />
<Stepper label="Step" bind:value={gain} />
<Time format="clock" value={new Date(0)} />
<TriggerPad action="Hit" onhit={() => hits++} om={{pressure:0, hold:0, repeat:4}} />
<Playhead treatment="checker" om={false} />
<TimeAxis elapsed={position} span={30} />
<EventLanes tracks={[{id:'note',label:'ON',events:[{time:3,shape:'tick'}]}]}
  window={[0,30]} om={{playhead:{at:position}}} />
<Scrubber label="Seek" bind:value={position} duration={30} om={{bufferedRange:range}} />
<RangeSelector label="Loop" max={30} bind:value={range} minSpan={1} om={{endpoints:true}} />
<Transport label="Player" playback="paused" {position} duration={30} oncommand={cmd => {
  if (cmd === 'stop') position = 0
}} />
<TextInput label="Message" bind:value={input} om={{tokenCount:{current:0,total:100}}} />
<ChatOutput runs={[{text:input, highlight:'blue'}]} om={{header:'TOTEMui',time:position}} />
<XYPad label="Pan" xRange={axis} yRange={axis} bind:value={point} om={{grid:true, coordinates:true}} />
<MovementTrail points={[{x:0,y:5},point]} xRange={axis} yRange={axis} />
<Panel title="SCOPE"><Grid system="polar" display="both" {point} om={{point:true}} /></Panel>
<Callout lines={['PAN', String(point.x)]} accent="signal" />
<Chip label="LEVEL" value={gain} />
<WheelSlot label="N" om={{pinned:include}} />
<Blip {kind} />
<Header title="TOTEMUI" om={{status:input,readouts:{simulation:15,motion:14}}} />
<Status items={[{label:'OUTPUT',value:gain}]} om={{footer:{rate:0,depth:0}}} />
<Controls palette="GLACIER" motion="15 FPS" variants="PX 5" layout="inline" />
<FrequencyTag frequency="130.00" state="live" />
<IdeaWheel {items} selection={include ? 'E' : 'N'} />
<Scope blips={[{id:'A',point,kind,tag:input} satisfies ScopeBlip]} om={{tags:true}} angle={90} />
<span id="sample">{position}/{range.join('/')}</span>
<output>{gain}/{source}/{active}/{include}</output>`)
  write('Invalid.svelte', `<script lang="ts">
  import { Fader, Meter, type FaderOM, Switch, StateLamp, Selector, OptionRow, Delta, Binding, Time, Counter, Encoder, TriggerPad, Playhead, TimeAxis, EventLanes, ChatOutput, Scrubber, RangeSelector, Transport, TextInput, Callout, Grid, MovementTrail, Panel, XYPad, Chip, WheelSlot, Blip, Header, Status, Controls, FrequencyTag, IdeaWheel, Scope } from '@totemui/svelte'
  let options = $state<FaderOM>({})
  const reused = { value: 22, om: { unit: '%' } }
</script>
<Fader label="Gain" value={70} bind:om={options} />
<Meter />
<Fader label="Gain" value={70} om={{ value: reused }} />
<Fader label="Gain" value={70} om={{delta:{current:80,baseline:12}}} />
<Switch label="Monitor" checked om={{state:{state:'off'}}} />
<StateLamp state="stale" />
<Selector label="Source" value="in" options={[{id:'in'}]} />
<OptionRow name="Show" selected="true" />
<Delta baseline={1} current={2} om={{current:{value:3}}} />
<Time format="clock" value={12} />
<Binding input="chord" keys="K" />
<Fader label="Gain" value={70} om={{history:true}} />
<Counter current={70} total={100} om={{remaining:{value:4}}} />
<Encoder label="Mix" value={2} om={{value:{value:100}}} />
<TriggerPad action="Tap" om={{pressure:true}} />
<Playhead treatment="dashed" />
<TimeAxis elapsed={1} span={60} om={{clock:2}} />
<EventLanes tracks={[]} window={[0,10]} om={{playhead:true}} />
<ChatOutput runs={[{text:'no',highlight:'purple'}]} />
<Scrubber label="Sample" duration={60} value={24} om={{scale:{max:44}}} />
<RangeSelector label="Loop" value={[0,1,2]} />
<Transport label="Sample" playback="playing" duration={60} position={24} />
<TextInput label="Message" value="hello" om={{budget:true}} />
<Grid display="both" />
<MovementTrail points={[{x:12}]} />
<Panel title="X" titleStyle="label" />
<Callout lines={['single']} />
<XYPad label="Point" value={{x:0,y:0}} om={{coordinates:{point:{x:1,y:1}}}} />
<Chip label="X" value={true} />
<WheelSlot label="RUN" state="pinned" />
<Blip kind="bar" />
<Header title="TOTEMUI" om={{ readouts:true }} />
<Status items={[{label:'Gain'}]} />
<Controls palette="GLACIER" variants="PX 5" />
<FrequencyTag frequency={134.95} />
<IdeaWheel items={[]} selection={2} />
<Scope blips={[{kind:'tick',id:'1'}]} />`)
  write('Quickstart.svelte', fence('svelte'))
  let diagnostics = ''
  try {
    execFileSync(bin('svelte-check'), ['--tsconfig', './tsconfig.json', '--output', 'machine'], { cwd: root })
  } catch (error) {
    diagnostics = error.stdout.toString()
  }
  const errors = diagnostics.split('\n').filter(line => line.includes(' ERROR '))
  assert.equal(errors.length, 37, diagnostics)
  assert.ok(!diagnostics.includes('"Quickstart.svelte"'), diagnostics)
  assert.match(diagnostics, /"Invalid.svelte" 6:.*non-bindable/)
  assert.match(diagnostics, /"Invalid.svelte" 7:.*Property 'value' is missing/)
  assert.match(diagnostics, /"Invalid.svelte" 8:.*property 'value' are incompatible/)
  for (let line=9; line<=42; line++) {
    assert.ok(errors.some(error => error.includes('"Invalid.svelte" '+line+':')), diagnostics)
  }

  write('server.js', `import { render } from 'svelte/server'
    import App from './App.svelte'
    export const html = render(App).body`)
  write('client.js', `import { hydrate } from 'svelte'
    import App from './App.svelte'
    hydrate(App, { target: document.body, recover: false })`)
  for (const ssr of [true, false]) {
    const entry = ssr ? 'server.js' : 'client.js'
    await build({
      root, configFile: false, plugins: [svelte()], logLevel: 'error',
      ssr: { noExternal: ['@totemui/svelte'] },
      build: {
        ssr, outDir: ssr ? 'server' : 'client', rollupOptions: {
          input: join(root, entry), output: { format: ssr ? 'es' : 'iife', entryFileNames: entry }
        }
      }
    })
  }
  const { html } = await import(join(root, 'server/server.js'))
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH })
  const page = await browser.newPage()
  const issues = []
  page.on('pageerror', error => issues.push(error.message))
  page.on('console', message => {
    if (['warning', 'error'].includes(message.type())) issues.push(message.text())
  })
  await page.setContent(`<!doctype html><body>${html}</body>`)
  const families = ['Label', 'Marker', 'Scale', 'Value', 'Meter', 'Fader', 'Button', 'Switch', 'Selector',
    'OptionRow', 'StateLamp', 'Delta', 'Binding', 'Counter', 'DataTag', 'Encoder', 'FaceKeys', 'Live',
    'Sparkline', 'Stepper', 'Time', 'TriggerPad', 'Playhead', 'TimeAxis', 'EventLanes', 'ChatOutput',
    'TextInput', 'Scrubber', 'RangeSelector', 'Transport', 'Callout', 'Grid', 'MovementTrail', 'Panel', 'XYPad',
    'Chip', 'WheelSlot', 'Blip', 'Header', 'Status', 'Controls', 'FrequencyTag', 'IdeaWheel', 'Scope']
  for (const family of families) assert.ok(await page.locator(`[data-totem="${family}"]`).count(), family)
  const original = await page.getByRole('slider',{name:'Gain'}).elementHandle()
  const controls = await page.locator('input, button').elementHandles()
  await page.addScriptTag({ path: join(root, 'client/client.js') })
  for (const control of controls) assert.ok(await control.evaluate(node => node.isConnected))
  await original.press('ArrowRight')
  await page.locator('body > [data-totem="Value"]', { hasText: '71' }).waitFor({ timeout: 2000 })
  assert.equal(await page.locator('[data-totem=Fader] [data-part=difference] [data-part=value]').textContent(), '+21')
  await page.getByRole('switch', {name:'Listen'}).press('Space')
  await page.getByRole('button', {name:'Include'}).press('Enter')
  await page.getByRole('radio', {name:'Input'}).press('ArrowRight')
  assert.equal(await page.locator('output').textContent(), '71/out/false/true')
  await page.getByRole('button', {name:'Clear'}).click()
  assert.equal(await page.locator('output').textContent(), '0/out/false/true')
  await page.getByRole('slider', {name:'Encoder'}).press('ArrowUp')
  await page.getByRole('button', {name:'Increase Step'}).click()
  assert.equal(await page.locator('output').textContent(), '2/out/false/true')
  await page.getByRole('button', {name:'Hit'}).press('Space')
  assert.equal(await page.locator('[data-part=remaining] [data-part=value]').textContent(), '9')
  await page.getByRole('slider',{name:'Seek'}).press('ArrowRight')
  await page.getByRole('slider',{name:'Loop start'}).press('ArrowLeft')
  assert.equal(await page.locator('#sample').textContent(),'13/2/24')
  await page.getByRole('button',{name:'Stop'}).click()
  assert.equal(await page.locator('#sample').textContent(),'0/2/24')
  await page.getByRole('textbox',{name:'Message'}).fill('Hydrated')
  assert.equal(await page.locator('[data-part=response]').textContent(),'Hydrated')
  await page.getByRole('slider',{name:'Pan X'}).press('ArrowLeft')
  assert.equal(await page.locator('[data-totem=Callout] [data-part=second]').textContent(), '11')
  assert.match(await page.locator('[data-totem=MovementTrail] svg').getAttribute('aria-label'), /latest X 11, Y 5/)
  assert.equal(await page.locator('[data-totem=Panel] [data-part=value]').first().textContent(), '12.08')
  assert.equal(await page.locator('[data-totem=Header] [data-part=status]').textContent(),'Hydrated')
  assert.equal(await page.locator('[data-totem=Scope] [data-part=tag]').textContent(),'Hydrated')
  assert.equal(await page.locator('[data-totem=Status] [data-part=value]').textContent(),'2')
  assert.equal(await page.locator('[data-totem=WheelSlot] [data-part=pinned]').count(),1)
  assert.equal(await page.locator('[data-totem=IdeaWheel]').getAttribute('data-selection'),'E')
  assert.deepEqual(issues, [])

  // The README quickstart, verbatim, against the packed exports.
  assert.equal(fence('sh'), 'npm i @totemui/svelte')
  write('quickstart.js', `${fence('js')}
import { mount } from 'svelte'
import Quickstart from './Quickstart.svelte'
mount(Quickstart, { target: document.body })`)
  await build({
    root, configFile: false, plugins: [svelte()], logLevel: 'error',
    build: { outDir: 'quickstart', assetsInlineLimit: 0, cssCodeSplit: false, rollupOptions: {
      input: join(root, 'quickstart.js'),
      output: { format: 'iife', entryFileNames: 'quickstart.js', assetFileNames: '[name][extname]' }
    } }
  })
  const emitted = readdirSync(join(root, 'quickstart'))
  assert.ok(emitted.includes('DepartureMono-Regular.woff2'), emitted.join())
  const cssFile = emitted.find(file => file.endsWith('.css'))
  assert.ok(cssFile, emitted.join())
  const css = readFileSync(join(root, 'quickstart', cssFile), 'utf8')
  assert.match(css, /@font-face\{font-family:Departure Mono/)
  assert.match(css, /--tt-font:/)
  const quick = await browser.newPage()
  const quickIssues = []
  quick.on('pageerror', error => quickIssues.push(error.message))
  await quick.setContent('<!doctype html><body></body>')
  await quick.addStyleTag({ content: css.replace(/url\([^)]*\)/g, 'none') })
  await quick.addScriptTag({ path: join(root, 'quickstart/quickstart.js') })
  const gain = quick.getByRole('slider', { name: 'GAIN' })
  assert.equal(await gain.inputValue(), '70')
  await gain.press('ArrowRight')
  assert.equal(await gain.inputValue(), '71')
  assert.equal(await quick.locator('[data-totem=Meter]').count(), 1)
  assert.equal(await quick.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--tt-font').includes('Departure Mono')), true)
  assert.deepEqual(quickIssues, [])
  console.log('README quickstart resolved @totemui/svelte and @totemui/svelte/theme.css from the tarball')
  console.log('Packed consumer passed types, SSR, hydration and bindings for', families.length, 'families')
} finally {
  await browser?.close()
  rmSync(root, { recursive: true, force: true })
}
