// Use a disposable browser profile. The contact endpoint must never receive test data.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { preview } from 'vite'
import { pages, origin } from '../src/metadata.js'

const server = await preview({ preview: { port: 5204, strictPort: false } })
const base = server.resolvedUrls.local[0].replace(/\/$/, '')
const errors = []
let browser
try {
  browser = await chromium.launch({
    executablePath:
      process.env.BROWSER_PATH || '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
    ignoreDefaultArgs: [
      '--disable-extensions',
      '--disable-component-update',
      '--disable-background-networking',
    ],
  })
  for (const mode of ['standard', 'software', 'texture', 'nojs', 'blocked']) {
    const p = await browser.newPage({
      javaScriptEnabled: mode !== 'nojs',
      reducedMotion: 'reduce',
      viewport: { width: 1280, height: 800 },
    })
    p.setDefaultTimeout(6500)
    p.on('pageerror', (error) => errors.push(error.message))
    let submits = 0
    await p.route('**/*', async (r) => {
      const req = r.request()
      if (req.url().startsWith('https://challenges.cloudflare.com/turnstile/v0/api.js'))
        return r.fulfill({
          status: 200,
          contentType: 'application/javascript',
          body: `window.turnstile = { render: (host, options) => { window.testTurnstileOptions = options; return 'mock-widget'; }, execute: () => setTimeout(() => window.testTurnstileOptions.callback('mock-turnstile-token'), 0), remove: () => {} }`,
        })
      const worker = req.url() === 'https://forms.axeomlabs.in/contact'
      if ((worker || req.url() === 'https://api.web3forms.com/submit') && req.method() === 'POST') {
        const payload = req.postDataJSON()
        assert.equal(payload.email, 'test@example.com')
        if (worker) {
          assert.equal(payload.turnstileToken, 'mock-turnstile-token')
          assert.match(payload.requestId, /^[0-9a-f-]{36}$/i)
          assert(!payload.access_key)
        } else {
          assert(payload.access_key)
          assert(!payload.turnstileToken)
        }
        submits++
        return r.fulfill({
          status: submits === 1 ? 503 : 200,
          json: { success: submits !== 1 },
          headers: { 'Access-Control-Allow-Origin': '*' },
        })
      }
      if (!req.url().startsWith(base + '/')) {
        errors.push('Unexpected request ' + req.url())
        return r.abort()
      }
      if (
        (mode === 'texture' && req.url().includes('/lunar/')) ||
        (mode === 'blocked' && req.resourceType() === 'script')
      )
        return r.abort('blockedbyclient')
      return r.continue()
    })
    if (mode === 'software')
      await p.addInitScript(() => {
        const original = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (name, ...rest) {
          if (name === 'webgl2') return null
          return original.call(this, name, ...rest)
        }
      })
    const scripted = !['nojs', 'blocked'].includes(mode)
    const renderer = mode === 'software' ? 'software' : 'webgl'
    for (const path of Object.keys(pages).concat('/not-found/example')) {
      const response = await p.goto(base + path)
      const valid = Object.hasOwn(pages, path)
      assert.equal(response.status(), valid ? 200 : 404)
      if (scripted) await p.waitForSelector('html.interactive', { state: 'attached' })
      assert.equal(await p.locator('h1:visible').count(), 1)
      if (valid) assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'), origin + path)
      for (const width of [320, 390, 768, 1280]) {
        await p.setViewportSize({ width, height: 800 })
        assert(
          await p.evaluate(() => document.body.scrollWidth <= innerWidth + 1),
          mode + ' ' + path + ' ' + width,
        )
      }
      if (path === '/') {
        if (scripted) {
          await p.waitForSelector('.rendered canvas[data-renderer=' + renderer + ']')
          await p.locator('.chapter-nav [href="#precision"]').click()
          await p.locator('.grip').click()
          assert.match(await p.locator('.grip').innerText(), /Open gripper/)
          if (mode === 'standard') {
            await p
              .locator('.mission canvas')
              .evaluate((el) => el.dispatchEvent(new Event('webglcontextlost')))
            await p.waitForSelector('canvas[data-renderer=software]')
          }
          await p.locator('#nav a[href="/research"]').click()
          await p.waitForFunction((title) => document.title === title, pages['/research'][0])
          assert.equal(await p.locator('link[rel=canonical]').getAttribute('href'), origin + '/research')
          assert.equal(
            JSON.parse(await p.locator('script[type="application/ld+json"]').textContent())['@graph'][2].url,
            origin + '/research',
          )
        } else {
          assert.equal(await p.locator('#nav a:visible').count(), 6)
          assert.equal(await p.locator('.chapter:visible').count(), 4)
          assert.equal(await p.locator('.film-link:visible').count(), 1)
          await p.setViewportSize({ width: 390, height: 844 })
          await p.locator('.plain-menu summary').click()
          assert.equal(await p.locator('#nav a:visible').count(), 6)
        }
      }
      if (scripted && ['/systems', '/robotics', '/research'].includes(path)) {
        await p.locator('.inspect').click()
        await p.waitForSelector('.model-display canvas[data-renderer=' + renderer + ']')
        await p.locator('.model-controls input').press('End')
        await p.keyboard.press('Escape')
      }
      if (path === '/contact' && scripted) {
        const fill = async () => {
          for (const [name, value] of Object.entries({
            name: 'Automated test',
            email: 'test@example.com',
            subject: 'Testing',
            message: 'Mock only',
          }))
            await p.locator('[name=' + name + ']').fill(value)
        }
        await fill()
        await p.locator('.enquiry form button').click()
        await p.getByText(/couldn’t confirm/).waitFor()
        assert.equal(await p.locator('textarea').inputValue(), 'Mock only')
        await p.locator('.enquiry form button').click()
        await p.getByText(/message was submitted/).waitFor()
        assert.equal(await p.locator('textarea').inputValue(), '')
        await p.goto(base + '/')
        await p.locator('html.interactive').waitFor({ state: 'attached' })
        for (const [name, value] of Object.entries({
          name: 'Test',
          email: 'test@example.com',
          message: 'Home',
        }))
          await p.locator('form [name=' + name + ']').fill(value)
        await p.locator('.enquiry form button').click()
        await p.getByText(/message was submitted/).waitFor()
        assert.equal(submits, 3)
      }
    }
    console.log(mode, 'passed')
    await p.close()
  }
  assert.deepEqual(errors, [])
} finally {
  await browser?.close()
  await server.close()
}
