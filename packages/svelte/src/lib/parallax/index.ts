export { default as ParallaxContext } from './ParallaxContext.svelte'
export { default as Layer } from './Layer.svelte'
export type { ParallaxContextProps } from './ParallaxContext.svelte'
export type { LayerProps } from './Layer.svelte'
export {
  getParallax,
  setParallax,
  PARALLAX_KEY,
  type ParallaxClock,
  type ParallaxHandle,
  type ParallaxInput,
  type ParallaxLayer
} from '../parallax.svelte.js'
