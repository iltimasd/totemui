import type { Interval, Point, TransportReading } from '@totemui/svelte'
import { movement } from './example.js'

export const projectLinks = {
  github: 'https://github.com/iltimasd/totemui',
  figma: 'https://www.figma.com/design/tuosG9NRmJjFBGFJ4oTAMQ'
} as const

export const seedSamples = [38, 42, 32, 35, 48, 52, 45, 45, 60, 80, 68, 35, 18, 25, 40, 45, 35, 50, 60, 52, 65, 90, 78, 62, 65, 55, 60, 70]
export const seedPoints: readonly Point[] = movement
export const seedInstruction = 'Use shorter steps.'

export class SharedCatalog {
  gain = $state(70)
  samples = $state.raw([...seedSamples])
  output = $state(50)
  baseline = $state(50)
  active = $state(true)
  points = $state.raw([...seedPoints])
  playhead = $state(24)
  loop = $state<Interval>([12, 36])
  playback = $state<TransportReading['playback']>('paused')
  step = $state(8)
  hits = $state(0)
  used = $state(700)
  wheelSelection = $state('expand')
  instruction = $state(seedInstruction)

  point = $derived(this.points[this.points.length - 1])
  previous = $derived(this.points[this.points.length - 2] ?? this.points[0])
  liveFromPlayback = $derived(
    this.playback === 'playing' ? 'live' as const
      : this.playback === 'stopped' ? 'offline' as const
        : 'held' as const
  )

  setGain = (value: number) => {
    this.gain = value
    if (value !== this.samples[this.samples.length - 1]) {
      this.samples = [...this.samples.slice(1), value]
    }
  }

  move = (next: Point) => {
    const current = this.points[this.points.length - 1]
    if (next.x !== current.x || next.y !== current.y) {
      this.points = [...this.points.slice(1), next]
    }
  }

  resetLevel = () => {
    this.gain = 70
    this.samples = [...seedSamples]
    this.output = 50
    this.baseline = 50
  }

  resetToggle = () => {
    this.active = true
  }

  resetSpatial = () => {
    this.points = [...seedPoints]
  }

  resetTimeline = () => {
    this.playhead = 24
    this.loop = [12, 36]
    this.playback = 'paused'
  }

  resetCount = () => {
    this.step = 8
    this.hits = 0
    this.used = 700
  }

  resetWheel = () => {
    this.wheelSelection = 'expand'
  }

  resetText = () => {
    this.instruction = seedInstruction
  }

  resetAll = () => {
    this.resetLevel()
    this.resetToggle()
    this.resetSpatial()
    this.resetTimeline()
    this.resetCount()
    this.resetWheel()
    this.resetText()
  }

  resetLinked = (id: string) => {
    if (id === 'fader' || id === 'value' || id === 'meter' || id === 'spark' || id === 'delta') this.resetLevel()
    else if (id === 'switch' || id === 'lamp') this.resetToggle()
    else if (id === 'pad' || id === 'grid' || id === 'trail') this.resetSpatial()
    else if (id === 'scrub' || id === 'range' || id === 'trans' || id === 'play' || id === 'time' || id === 'axis' || id === 'lane' || id === 'live') {
      this.resetTimeline()
    }
    else if (id === 'trig' || id === 'step' || id === 'count') this.resetCount()
    else if (id === 'wheel' || id === 'wslot') this.resetWheel()
    else if (id === 'input') this.resetText()
  }
}
