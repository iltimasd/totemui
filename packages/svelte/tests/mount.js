import { mount } from 'svelte'
import '@totemui/svelte/theme.css'
import Fixtures from './Fixtures.svelte'

mount(Fixtures, { target: document.querySelector('main') })
