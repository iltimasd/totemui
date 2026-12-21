<script module lang="ts">
  import type { Snippet } from 'svelte'
  import type { ParallaxClock, ParallaxInput } from '../parallax.svelte.js'

  export type ParallaxContextProps = {
    clock: ParallaxClock
    travel?: number
    disabled?: boolean
    input?: ParallaxInput
    children: Snippet
  }
</script>

<script lang="ts">
  import { SvelteSet } from 'svelte/reactivity'
  import { prefersReducedMotion } from 'svelte/motion'
  import {
    inputSource, layerOffset, padRangeOrDefault, padUnit, pointerUnit,
    setParallax, tiltUnit, type ParallaxLayer
  } from '../parallax.svelte.js'

  let { clock, travel = 4, disabled = false, input = 'pointer', children }: ParallaxContextProps = $props()

  const layers = new SvelteSet<ParallaxLayer>()
  let root: HTMLDivElement | undefined
  let pointer: { x: number; y: number } | undefined
  let tilt = { x: 0, y: 0 }
  let inside = false
  let held = false
  let stopClock: (() => void) | undefined
  let source: ReturnType<typeof inputSource> = 'pointer'

  setParallax({
    register(layer) {
      layers.add(layer)
      return () => { layers.delete(layer) }
    }
  })

  function write(layer: ParallaxLayer, x: number, y: number) {
    if (layer.x === x && layer.y === y) return
    layer.x = x
    layer.y = y
    layer.node.style.transform = 'translate(' + x + 'px, ' + y + 'px)'
  }

  function rest() {
    for (const layer of layers) write(layer, 0, 0)
  }

  function resting() {
    return disabled || prefersReducedMotion.current
  }

  function clampManual(n: number) {
    if (!Number.isFinite(n)) return 0
    return Math.max(-1, Math.min(1, n))
  }

  function units() {
    if (resting()) return { x: 0, y: 0 }
    if (source === 'manual' && input && typeof input === 'object' && input.source === 'manual') {
      return { x: clampManual(input.x), y: clampManual(input.y) }
    }
    if (source === 'pad' && input && typeof input === 'object' && input.source === 'pad') {
      return {
        x: padUnit(input.x, padRangeOrDefault(input.xRange)),
        y: padUnit(input.y, padRangeOrDefault(input.yRange), true)
      }
    }
    if (source === 'tilt') return tilt
    if (!inside || !pointer || !root) return { x: 0, y: 0 }
    // Always measure the stationary parent. Moving layers must not feed back into u.
    const box = root.getBoundingClientRect()
    if (!(box.width > 0 && box.height > 0)) return { x: 0, y: 0 }
    return {
      x: pointerUnit(pointer.x, box.left, box.width),
      y: pointerUnit(pointer.y, box.top, box.height)
    }
  }

  function apply() {
    if (held) return
    if (resting()) {
      rest()
      return
    }
    const unit = units()
    const span = Number.isFinite(travel) ? travel : 4
    for (const layer of layers) {
      write(layer, layerOffset(unit.x, span, layer.depth()), layerOffset(unit.y, span, layer.depth()))
    }
  }

  function driving() {
    if (resting()) return false
    if (source === 'pointer') return inside && !!pointer
    return true
  }

  function syncClock() {
    if (driving()) {
      if (!stopClock) stopClock = clock.subscribe('motion', apply)
      return
    }
    if (stopClock) {
      stopClock()
      stopClock = undefined
    }
    if (!held) rest()
  }

  function onPointerMove(event: PointerEvent) {
    if (event.pointerType === 'touch') return
    pointer = { x: event.clientX, y: event.clientY }
    inside = true
    syncClock()
  }

  function onPointerDown(event: PointerEvent) {
    if (event.pointerType === 'touch' || event.button !== 0) return
    held = true
    pointer = { x: event.clientX, y: event.clientY }
    inside = true
  }

  function onPointerUp() {
    if (!held) return
    held = false
    if (root && pointer) {
      const box = root.getBoundingClientRect()
      inside = pointer.x >= box.left && pointer.x <= box.right && pointer.y >= box.top && pointer.y <= box.bottom
    }
    if (!inside) {
      pointer = undefined
      syncClock()
      return
    }
    apply()
  }

  function onPointerLeave() {
    if (held) return
    pointer = undefined
    inside = false
    syncClock()
  }

  function onTilt(event: DeviceOrientationEvent) {
    tilt = { x: tiltUnit(event.gamma), y: tiltUnit(event.beta) }
  }

  function bindHost(node: HTMLDivElement, _host: typeof host) {
    root = node
    source = inputSource(input)
    const leave = () => onPointerLeave()
    const move = (event: PointerEvent) => onPointerMove(event)
    function listen() {
      node.addEventListener('pointermove', move)
      node.addEventListener('pointerleave', onPointerLeave)
      node.addEventListener('pointercancel', onPointerLeave)
      node.addEventListener('pointerdown', onPointerDown)
    }
    function unlisten() {
      node.removeEventListener('pointermove', move)
      node.removeEventListener('pointerleave', onPointerLeave)
      node.removeEventListener('pointercancel', onPointerLeave)
      node.removeEventListener('pointerdown', onPointerDown)
    }
    if (source === 'pointer') listen()
    if (source === 'tilt') window.addEventListener('deviceorientation', onTilt)
    window.addEventListener('blur', leave)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerUp)
    syncClock()
    apply()
    return {
      update() {
        unlisten()
        window.removeEventListener('deviceorientation', onTilt)
        source = inputSource(input)
        if (source === 'pointer') listen()
        if (source === 'tilt') window.addEventListener('deviceorientation', onTilt)
        if (source !== 'pointer') onPointerLeave()
        else syncClock()
        apply()
      },
      destroy() {
        unlisten()
        window.removeEventListener('deviceorientation', onTilt)
        window.removeEventListener('blur', leave)
        window.removeEventListener('pointerup', onPointerUp)
        window.removeEventListener('pointercancel', onPointerUp)
        if (stopClock) {
          stopClock()
          stopClock = undefined
        }
        held = false
        rest()
        if (root === node) root = undefined
      }
    }
  }

  const host = $derived({ disabled, travel, input, clock, reduced: prefersReducedMotion.current })
</script>

<div class="parallax" use:bindHost={host}>
  {@render children()}
</div>

<style>
  .parallax { position: relative; }
</style>
