import { getContext, setContext } from 'svelte'
import type { AxisRange } from './types.js'
import { padRange } from './internal/position.js'

export const PARALLAX_KEY = Symbol('parallax')

export type ParallaxClock = {
  subscribe(layer: 'motion', tick: (deltaMs: number) => void): () => void
}

export type ParallaxInput =
  | 'pointer'
  | 'tilt'
  | { source: 'pointer' }
  | { source: 'tilt' }
  | { source: 'manual'; x: number; y: number }
  | { source: 'pad'; x: number; y: number; xRange?: AxisRange; yRange?: AxisRange }

export type ParallaxLayer = {
  node: HTMLElement
  depth: () => number
  x: number
  y: number
}

export type ParallaxHandle = {
  register(layer: ParallaxLayer): () => void
}

export function setParallax(handle: ParallaxHandle) {
  setContext(PARALLAX_KEY, handle)
}

export function getParallax(): ParallaxHandle | undefined {
  return getContext<ParallaxHandle | undefined>(PARALLAX_KEY)
}

export function clampDepth(d: number) {
  if (!Number.isFinite(d)) return 0
  return Math.max(-1, Math.min(1, d))
}

export function clampUnit(n: number) {
  if (!Number.isFinite(n)) return 0
  return Math.max(-1, Math.min(1, n))
}

export function inputSource(input: ParallaxInput | undefined) {
  if (!input || input === 'pointer') return 'pointer'
  if (input === 'tilt') return 'tilt'
  return input.source
}

export function pointerUnit(client: number, start: number, length: number) {
  if (!(length > 0) || !Number.isFinite(client) || !Number.isFinite(start)) return 0
  return clampUnit(2 * (client - start) / length - 1)
}

export function padUnit(value: number, range: AxisRange, invert = false) {
  const span = range.max - range.min
  if (!(span > 0) || !Number.isFinite(value)) return 0
  const unit = clampUnit(2 * (value - range.min) / span - 1)
  return invert ? -unit : unit
}

export function tiltUnit(degrees: number | null) {
  if (degrees == null || !Number.isFinite(degrees)) return 0
  return clampUnit(degrees / 45)
}

export function layerOffset(unit: number, travel: number, depth: number) {
  return Math.round(unit * travel * clampDepth(depth))
}

export function padRangeOrDefault(range: AxisRange | undefined) {
  return range ?? padRange
}
