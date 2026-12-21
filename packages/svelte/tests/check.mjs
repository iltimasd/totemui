import { checkLanding } from './landing.mjs'
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { checkClock } from './clock.mjs'
import { checkGestures } from './gestures.mjs'
import { checkSignals } from './signals.mjs'
import { checkChannel } from './channel.mjs'
import { checkTimeline } from './timeline.mjs'
import { checkPosition } from './position.mjs'
import { checkReadouts, checkBoard } from './instrument.mjs'
import { checkOptions, checkCatalog } from './options.mjs'
import { checkParallax } from './parallax.mjs'
import assert from 'node:assert/strict'

const server = await createServer({ logLevel: 'error', server: { port: 0, host: '127.0.0.1', hmr: false } })
let browser
try {
  await server.listen()
  const root = server.resolvedUrls.local[0]
  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH })
  const page = await browser.newPage({ viewport: { width: 1440, height: 1350 }, deviceScaleFactor: 1 })
  page.setDefaultTimeout(4000)
  const issues = []
  page.on('pageerror', err => issues.push(err.message))
  page.on('console', msg => { if (['error','warning'].includes(msg.type())) issues.push(msg.text()) })
  await page.goto(root + 'tests/', {waitUntil: 'networkidle'})
  assert.ok(await page.evaluate(async () => (await document.fonts.load('11px "Departure Mono"')).length > 0))
  await checkLanding(browser, root)
  await checkClock(browser, root)
  console.log('Shared clock and catalog FPS passed')
  await checkParallax(browser, root)
  await checkGestures(page)
  console.log('Fader gestures passed')
  await checkSignals(page)
  await checkChannel(page)
  await checkTimeline(page)
  await checkPosition(page)
  await checkReadouts(page)
  await checkOptions(page)
  await checkCatalog(browser, root)
  await checkBoard(browser, root)
  assert.deepEqual(issues, [])
} finally {
  await browser?.close()
  await server.close()
}
