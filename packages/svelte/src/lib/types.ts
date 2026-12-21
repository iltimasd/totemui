import type { Snippet } from 'svelte'

export type Face = 'blue' | 'green' | 'red' | 'pink'
export type Tone = 'paper' | 'muted' | Face
export type Orientation = 'horizontal' | 'vertical'
export type Interval = readonly [start: number, end: number]
export type Point = Readonly<{ x: number; y: number }>
export type AxisRange = Readonly<{ min: number; max: number; step?: number }>
export type Edit = { source: 'keyboard' | 'pointer' | 'text'; originalEvent: Event }

export type RootProps = {
  id?: string
  class?: string
  style?: string
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-describedby'?: string
  [attribute: `data-${string}`]: string | number | boolean | undefined
}

export type Region<R> = Snippet<[Readonly<R>]>
export type Regions<R> = {
  above?: Region<R>
  leading?: Region<R>
  trailing?: Region<R>
  below?: Region<R>
}

/** A shorthand is safe only when the parent supplies all required inputs. */
export type Part<R, P> = P | Region<R> | false | ({} extends P ? true : never)
export type Owned<P, K extends keyof P> = Omit<P, K> & { [Key in K]?: never }
