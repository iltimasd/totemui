import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'

export default defineConfig({
  plugins: [svelte()],
  resolve: {
    alias: [
      { find: /^@totemui\/svelte$/, replacement: fileURLToPath(new URL('./src/lib/index.ts', import.meta.url)) },
      { find: '@totemui/svelte/theme.css', replacement: fileURLToPath(new URL('./src/lib/theme.css', import.meta.url)) }
    ]
  }
})
