<script module lang="ts">
  import { XYPad, type XYPadOM } from '@totemui/svelte'
  import { seedPoints, type SharedCatalog } from '../shared.svelte.js'
  import { visibleMotion } from '../motion.svelte.js'

  // Round the far corner, then trace the same curls on the way back.
  const outward = [...seedPoints, { x: 50, y: 41 }]
  const loop = [...outward, ...outward.map(({ x, y }) => ({ x: -x, y: -y }))]

  const interval = 200
  const duration = (seedPoints.length - 1) * interval

  function positionAt(ms: number) {
    const phase = ms / interval
    const index = Math.floor(phase)
    const t = phase - index
    const a = loop[index % loop.length]
    const b = loop[(index + 1) % loop.length]
    return {
      x: Math.round(a.x + (b.x - a.x) * t),
      y: Math.round(a.y + (b.y - a.y) * t)
    }
  }
</script>

<script lang="ts">
  let { shared, grid, trail = true, coordinates = false }: {
    shared: SharedCatalog
    grid: XYPadOM['grid']
    trail?: boolean
    coordinates?: boolean
  } = $props()

  let focused = $state(false)
  let elapsed = duration
  const history = seedPoints.map((point, i) => ({ point, time: i * interval }))
  const observe = visibleMotion(() => !focused, ms => {
    // Sample only the tip. A recorded point stays fixed until it ages out.
    elapsed += ms
    const point = positionAt(elapsed)
    const last = history[history.length - 1].point
    if (last.x === point.x && last.y === point.y) return
    history.push({ point, time: elapsed })
    while (history[0].time < elapsed - duration) history.shift()
    shared.points = history.map(sample => sample.point)
  })
</script>

<div use:observe>
  <XYPad label="Position" bind:value={() => shared.point, shared.move}
    onfocusin={() => focused = true} onfocusout={() => focused = false}
    om={{ grid, trail: trail && { points: shared.points }, coordinates }}/>
</div>
