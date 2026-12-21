<script module lang="ts">
  import type { HTMLAttributes } from 'svelte/elements'
  import type { Edit, Owned, Part, Regions, RootProps } from '../types.js'
  import type { LabelProps } from '../readouts/Label.svelte'
  import type { ValueProps } from '../readouts/Value.svelte'
  import type { DeltaProps } from '../readouts/Delta.svelte'
  import type { BindingProps } from '../readouts/Binding.svelte'

  export type StepperReading = Readonly<{
    label: string
    value: number
    min: number
    max: number
    step: number
    defaultValue?: number
    disabled: boolean
  }>
  type Caption = Owned<ValueProps, 'value'>
  export type StepperOM = {
    label?: Part<StepperReading, Owned<LabelProps, 'text'>>
    limits?: Part<StepperReading, { min?: Caption; max?: Caption }>
    default?: Part<StepperReading, Caption>
    delta?: Part<StepperReading, Owned<DeltaProps, 'current'>>
    binding?: Part<StepperReading, BindingProps>
  }
  type Native = Omit<HTMLAttributes<HTMLDivElement>, keyof RootProps | 'children' | 'role'>
  export type StepperProps = Native & RootProps & Regions<StepperReading> & {
    label: string
    value: number
    min?: number
    max?: number
    step?: number
    defaultValue?: number
    format?: (value: number) => string
    disabled?: boolean
    om?: false | StepperOM
    oncommit?: (value: number, edit: Edit) => void
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import { setting } from '../internal/range.js'
  import Button from './Button.svelte'
  import Label from '../readouts/Label.svelte'
  import Value from '../readouts/Value.svelte'
  import Delta from '../readouts/Delta.svelte'
  import Binding from '../readouts/Binding.svelte'
  import home from '../assets/5771d6496cc6a9a9.svg'

  let {
    label, value = $bindable(), min = 0, max = 100, step = 1, defaultValue, format = String,
    disabled = false, om, oncommit, class: className, style, above, below, leading, trailing,
    ...native
  }: StepperProps = $props()

  const current = $derived(setting(value, min, max, step))
  const reading: StepperReading = $derived({ label, value: current, min, max, step, defaultValue, disabled })
  const parts = $derived(om || {})
  const limits = $derived(typeof parts.limits === 'object' ? parts.limits : {})

  function preventRepeat(event: KeyboardEvent) {
    if (event.repeat && event.key === 'Enter') event.preventDefault()
  }

  function change(direction: number, originalEvent: MouseEvent) {
    if (disabled || originalEvent.defaultPrevented) return
    const next = setting(current + direction * step, min, max, step)
    if (current === next) return
    value = next
    oncommit?.(next, { originalEvent, source: originalEvent.detail === 0 ? 'keyboard' : 'pointer' })
  }
</script>

{#snippet caption(prefix: string, number: number, options: Caption = {})}
  <Value treatment="plain" om={{ prefix }} {...options} value={number}
    format={options.format ?? (() => format(number))} />
{/snippet}

<Frame family="Stepper" {reading} class={className} {style} {above} {below} {leading} {trailing}>
  <div class="stack">
    {#if typeof parts.label === 'function'}
      {@render parts.label(reading)}
    {:else if parts.label}
      <Label {...parts.label === true ? {} : parts.label} text={label} />
    {/if}
    <div {...native} role="group" data-part="control" aria-label={native['aria-label'] ?? label}>
      <Button action="-" aria-label={`Decrease ${label}`} disabled={disabled || current <= min}
        onkeydown={preventRepeat} onclick={event => change(-1, event)} />
      <div aria-live="polite" class:disabled><Value value={format(current)} /></div>
      <Button action="+" aria-label={`Increase ${label}`} disabled={disabled || current >= max}
        onkeydown={preventRepeat} onclick={event => change(1, event)} />
    </div>
    {#if typeof parts.limits === 'function'}
      {@render parts.limits(reading)}
    {:else if parts.limits}
      <div data-part="limits">
        {@render caption('MIN', min, limits.min)}
        {@render caption('MAX', max, limits.max)}
      </div>
    {/if}
    {#if typeof parts.default === 'function'}
      {@render parts.default(reading)}
    {:else if parts.default && defaultValue !== undefined}
      <div data-part="default">
        <img src={home} width="7" height="7" alt="" />
        {@render caption('DEFAULT', defaultValue, parts.default === true ? {} : parts.default)}
      </div>
    {/if}
    {#if typeof parts.delta === 'function'}
      {@render parts.delta(reading)}
    {:else if parts.delta}
      <Delta {...parts.delta} current={current} />
    {/if}
    {#if typeof parts.binding === 'function'}
      {@render parts.binding(reading)}
    {:else if parts.binding}
      <Binding {...parts.binding} />
    {/if}
  </div>
</Frame>

<style>
  .stack, [data-part], [aria-live] { display: flex; align-items: center; gap: 6px; }
  .stack { flex-direction: column; align-items: start; }
  [data-part="limits"] { gap: 12px; }
  .disabled { opacity: 0.44; }
</style>
