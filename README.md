# TOTEMui

TOTEMui is a UI instrumentation component library inspired by air traffic control displays, oscilloscopes and the faders and meters on a mixing console. It is designed for input from a MIDI controller and the DualSense, and every component is Optionally Maximal (OM): the UI decides how much detail each piece of information shows.

[Demo and catalog](https://totem.iltim.as) · [Figma component library](https://www.figma.com/design/tuosG9NRmJjFBGFJ4oTAMQ)

| Package | Description |
|---|---|
| [`@totemui/svelte`](packages/svelte) | 13 Signals (inputs) and 31 Readouts (outputs) for Svelte 5 |

## Quickstart

Install the package. It needs Svelte 5.9 or later as a peer dependency.

```sh
npm i @totemui/svelte
```

Import the theme once, at your app's entry. It brings the design tokens and the Departure Mono font.

```js
import '@totemui/svelte/theme.css'
```

Then import components by name and bind them to your state.

```svelte
<script>
  import { Fader, Meter } from '@totemui/svelte'

  let gain = $state(70)
</script>

<Fader label="GAIN" bind:value={gain} om={{ label: true, value: true, scale: true }} />
<Meter value={gain} />
```

See the [package README](packages/svelte/README.md) for the ideas behind Signals, Readouts and OM, and the [catalog](https://totem.iltim.as/#catalog) for every component and variant.

## Community

| Unofficial port | Target |
|---|---|
| [`totemui-react`](https://github.com/Mario-SO/totemui-react) | React 19 |
| [`totemui-zig`](https://github.com/Mario-SO/totemui-zig) | Zig / DVUI |
| [`totemui-rs`](https://github.com/Mario-SO/totemui-rs) | Rust / GPUI |

## Development

This is an npm workspaces monorepo. Node 20 or later is required.

```sh
npm install
npm run dev          # catalog at http://localhost:8823
npm run check        # svelte-check
npm run build        # svelte-package into packages/*/dist
npm run build:demo   # static demo site into packages/svelte/build
npm test             # browser tests and a packed-tarball consumer test
```

The tests drive Chromium through Playwright. Run `npx playwright install chromium` once, or point `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` at an existing Chromium build.

The demo deploys to Vercel from the repository root with `vercel.json`: it runs `npm run build:demo` and serves `packages/svelte/build`.

## License

The code is [MIT](LICENSE) licensed. The bundled fonts are licensed under the SIL Open Font License 1.1: Departure Mono by Helena Zhang ships with the package, and DotGothic16 and IBM Plex Mono are used only by the demo site. Their licenses sit next to the fonts and in `packages/svelte/public/licenses/`. DualSense is a trademark of Sony Interactive Entertainment.
