import { mount } from 'svelte'
import { inject } from '@vercel/analytics'
import '@totemui/svelte/theme.css'
import App from './App.svelte'

if (import.meta.env.PROD) inject()

const target = document.getElementById('app')!
if (new URLSearchParams(location.search).get('example') === 'board') {
  import('./instrument/Board.svelte').then(({ default: Board }) => mount(Board, { target }))
} else {
  mount(App, { target })
}
