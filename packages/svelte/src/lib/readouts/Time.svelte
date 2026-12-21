<script module lang="ts">
  import type { Part, Region, Regions, RootProps } from '../types.js'
  import type { LabelProps } from './Label.svelte'

  /** Clock instants display in UTC. Other formats take a duration in seconds. */
  type Input =
    | { format: 'clock'; value: Date }
    | { format: 'relative' | 'elapsed' | 'remaining'; value: number }
  export type TimeReading = Readonly<Input & { text: string; fraction: string }>
  export type TimeOM = {
    label?: true | string | Part<TimeReading, LabelProps>
    fraction?: boolean | Region<TimeReading>
  }
  export type TimeProps = RootProps & Regions<TimeReading> & Input & { om?: false | TimeOM }

  const captions = { clock: 'AT', relative: 'SENT', elapsed: 'RUN', remaining: 'LEFT' }
  import { durationText } from '../internal/timeline.js'

  function read(format: Input['format'], value: Input['value']): TimeReading {
    if (format === 'clock') {
      if (typeof value === 'number' || !Number.isFinite(value.getTime())) {
        throw new RangeError('Time clock requires a valid Date')
      }
      const iso = value.toISOString().split('T')[1]
      return { format, value: new Date(value), text: iso.slice(0, 8), fraction: iso.slice(8, 11) }
    }
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      throw new RangeError('Time requires finite seconds')
    }
    const seconds = Math.abs(value)
    const whole = Math.floor(seconds)
    const text = format === 'relative' ? String(whole) : (format === 'remaining' ? '-' : '') + durationText(whole)
    // Use decimal digits to truncate hundredths without losing a digit at values like 0.29.
    const digits = seconds < 0.01 ? '' : String(seconds).split('.')[1] ?? ''
    return { format, value, text, fraction: '.' + digits.slice(0, 2).padEnd(2, '0') }
  }
</script>

<script lang="ts">
  import Frame from '../internal/Frame.svelte'
  import Label from './Label.svelte'
  import advance from '../assets/4c007cb9bfca6921.svg'

  let { format, value, om, ...rest }: TimeProps = $props()
  const reading = $derived(read(format, value))
  const label = $derived(om && om.label)
  const fraction = $derived(om && om.fraction)
</script>

<Frame {...rest} family="Time" {reading} data-format={format}>
  <div class="time">
    {#if label !== false && label !== undefined}
      <div data-part="label">
        {#if typeof label === 'function'}
          {@render label(reading)}
        {:else if typeof label === 'object'}
          <Label {...label} tone={label.tone ?? 'muted'} />
        {:else}
          <Label text={label === true ? captions[format] : label} tone="muted" />
        {/if}
      </div>
    {/if}
    <div data-part="reading">
      {#if format === 'elapsed'}
        <img src={advance} width="10" height="13" alt="" />
      {/if}
      <span data-part="value" class:remaining={format === 'remaining'}>{reading.text}</span>
      {#if fraction}
        <div data-part="fraction">
          {#if typeof fraction === 'function'}
            {@render fraction(reading)}
          {:else}
            <span>{reading.fraction}</span>
          {/if}
        </div>
      {/if}
      {#if format === 'relative'}<Label text="s" />{/if}
    </div>
    {#if format === 'relative'}<Label text="AGO" tone="pink" />{/if}
  </div>
</Frame>

<style>
  .time, [data-part] {
    display: flex;
    align-items: center;
  }

  .time {
    gap: 6px;
    --tt-label-tracking: 1px;
  }

  [data-part]:empty { display: none; }
  span { position: relative; top: 1px; }
  .remaining { color: var(--tt-red); }
  [data-part="fraction"] { color: var(--tt-muted); }
</style>
