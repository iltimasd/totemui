export const FPS_CHOICES = [8, 12, 15, 24, 30, 60] as const
export type FpsChoice = typeof FPS_CHOICES[number]
type Tick = (deltaMs: number) => void

function channel(rate: number) {
  const listeners = new Set<Tick>()
  let elapsed = 0
  return {
    listeners,
    reset() { elapsed = 0 },
    setRate(next: number) {
      // Keep the fraction of a second accumulated since the last sample.
      rate = next
    },
    advance(ms: number) {
      if (!listeners.size) return
      elapsed += ms
      const steps = Math.floor(elapsed * rate / 1000 + 1e-9)
      if (!steps) return
      // Coalesce missed frames into one update without slowing the animation.
      const delta = steps * 1000 / rate
      elapsed -= delta
      for (const tick of listeners) tick(delta)
    }
  }
}

/** Share one clock per instrument. Only subscribe while the display is active. */
export function createClock(initial: FpsChoice = 15) {
  if (!FPS_CHOICES.includes(initial)) throw new RangeError('Unsupported motion FPS')
  let fps = $state<FpsChoice>(initial)
  const channels = { motion: channel(initial), readout: channel(4) }
  let frame: number | undefined
  let last = 0

  function schedule() {
    if (frame !== undefined || document.hidden) return
    if (channels.motion.listeners.size || channels.readout.listeners.size)
      frame = requestAnimationFrame(update)
  }

  function update(now: number) {
    frame = undefined
    const delta = Math.max(0, now - last)
    last = Math.max(last, now)
    channels.motion.advance(delta)
    channels.readout.advance(delta)
    schedule()
  }

  function resume() {
    if (frame !== undefined) cancelAnimationFrame(frame)
    frame = undefined
    last = performance.now()
    schedule()
  }

  return {
    get fps() { return fps },
    set fps(value: FpsChoice) {
      if (!FPS_CHOICES.includes(value)) throw new RangeError('Unsupported motion FPS')
      channels.motion.setRate(value)
      fps = value
    },
    subscribe(layer: keyof typeof channels, tick: Tick) {
      if (typeof document === 'undefined') return () => {}
      const target = channels[layer]
      const idle = !channels.motion.listeners.size && !channels.readout.listeners.size
      const listener: Tick = ms => tick(ms)
      target.listeners.add(listener)
      if (idle) {
        document.addEventListener('visibilitychange', resume)
        resume()
      }
      return () => {
        if (!target.listeners.delete(listener)) return
        if (!target.listeners.size) target.reset()
        if (channels.motion.listeners.size || channels.readout.listeners.size) return
        document.removeEventListener('visibilitychange', resume)
        if (frame !== undefined) cancelAnimationFrame(frame)
        frame = undefined
      }
    }
  }
}
