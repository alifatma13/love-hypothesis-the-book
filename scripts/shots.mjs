// Smoke test + screenshots on a phone-sized screen.  node scripts/shots.mjs [outDir]
import { chromium } from 'playwright-core'

const out = process.argv[2] ?? 'shots'
const base = 'http://127.0.0.1:5317/#'
const browser = await chromium.launch({ channel: 'msedge' })
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true })
const page = await ctx.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(String(e)))
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))

const shot = async (name, wait = 1500) => {
  await page.waitForTimeout(wait)
  await page.screenshot({ path: `${out}/${name}.png` })
}

await page.goto(base + '/')
await page.evaluate(() => document.fonts.ready)
await shot('01-cover', 2500)
await page.goto(base + '/toc')
await shot('02-toc')
await page.goto(base + '/ch/02')
await shot('03-opener-start', 600)
await shot('04-opener-done', 4000)
await page.evaluate(() => window.scrollTo(0, innerHeight * 1.2))
await shot('05-reading', 800)
await page.evaluate(() => document.querySelector('[class*="email"]')?.scrollIntoView({ block: 'center' }))
await shot('06-email', 1200)
await page.goto(base + '/ch/07')
await page.waitForTimeout(1500)
await page.evaluate(() => document.querySelector('[class*="chat"]')?.scrollIntoView({ block: 'start' }))
await shot('07-chat', 2200)
// highlight via selection API
await page.evaluate(() => {
  const p = document.querySelectorAll('[data-ko]')[3]
  p.scrollIntoView({ block: 'center' })
  const t = p.firstChild
  const r = document.createRange(); r.setStart(t, 0); r.setEnd(t, Math.min(25, t.length))
  const s = getSelection(); s.removeAllRanges(); s.addRange(r)
})
await shot('08-selection-menu', 900)
await page.goto(base + '/ch/23')
await shot('09-epilogue', 4500)
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
await shot('10-result', 1500)
await page.evaluate(() => {
  const s = JSON.parse(localStorage.getItem('lh-reader')); s.state.settings.theme = 'night'
  localStorage.setItem('lh-reader', JSON.stringify(s))
})
await page.goto(base + '/ch/10'); await page.reload()
await shot('12-night-opener', 1200)
await page.goto(base + '/')
await shot('13-cover-again', 2500)
await page.goto(base + '/notes')
await shot('11-notes')
console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'no console errors')
await browser.close()
