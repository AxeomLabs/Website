// Run against the built, prerendered site, including a browser without JavaScript.
import assert from 'node:assert/strict'
import { chromium, firefox, webkit } from 'playwright-core'
import { preview } from 'vite'

const engine = process.env.ENGINE || 'brave'
const server = await preview({ preview: { port: 5355, strictPort: false } })
const base = server.resolvedUrls.local[0]
const article = 'news/how-thon-doe-walks'
const errors = []
let browser
async function open(options = {}) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, ...options })
  page.setDefaultTimeout(7000)
  page.on('pageerror', e => errors.push(e.message))
  return page
}

async function layout(page, file) {
  for (const [width,height] of [[280,620],[320,540],[390,844],[568,320],[844,390],[768,1024],
    [851,910],[900,380],[1024,768],[1280,800],[1920,540],[3440,1440]]) {
    await page.setViewportSize({width,height})
    await page.waitForTimeout(100)
    const box = await page.locator('.stride').boundingBox()
    assert(box.width > 150 && box.height >= 150 && box.x >= 0 && box.x+box.width <= width+1, JSON.stringify(box))
    if (height <= 540 && width >= 560)
      assert(box.y+box.height <= height+2, 'Player below fold at '+width+'x'+height+' '+JSON.stringify(box))
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth+1), 'Overflow at '+width+'x'+height)
    if (process.env.SHOTS && [390,568,844,1280].includes(width))
      await page.screenshot({path:process.env.SHOTS+'/'+file+width+'.jpg'})
  }
}

async function fallback(mode) {
  const page = await open({javaScriptEnabled: mode !== 'nojs'})
  if (mode === 'denied') await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null })
  if (mode === 'failed') await page.addInitScript(() => {
    CanvasRenderingContext2D.prototype.putImageData = () => { throw Error('Denied') }
  })
  if (mode === 'scripts') await page.route('**/*', r =>
    r.request().resourceType() === 'script' ? r.abort('blockedbyclient') : r.continue())
  if (mode === 'bad') await page.route('**/stride.bin', r => r.fulfill({body:'invalid'}))
  if (mode === 'blocked') await page.route('**/stride.bin', r => r.abort('blockedbyclient'))
  const sheet = page.waitForResponse(r => r.url().endsWith('walk-cycle.webp') && r.ok())
  await page.goto(base + 'news', {waitUntil:'domcontentloaded'})
  await page.locator('.walk-pose img').evaluate(img => img.decode())
  await sheet
  const loop = page.locator('.walk-loop')
  const position = () => loop.evaluate(el => getComputedStyle(el).backgroundPosition)
  // Some engines prefetch the sheet during the animation delay. Poll from
  // outside the document since in-page timers can be disabled too.
  for (let i=0; i<40; i++) {
    if (await loop.evaluate(el => getComputedStyle(el).backgroundImage !== 'none')) break
    await page.waitForTimeout(75)
  }
  const first = await position()
  await page.waitForTimeout(210)
  assert.notEqual(await position(), first, 'Preview should move in '+mode)
  await page.locator('.walk-preview label').click()
  await page.waitForTimeout(100)
  const paused = await position()
  await page.waitForTimeout(150)
  assert.equal(await position(), paused)
  await page.locator('.walk-stop').press('Space')
  assert.equal(await page.locator('.walk-stop').isChecked(),false)
  if (mode === 'nojs' || mode === 'scripts') {
    await layout(page, mode)
    await page.goto(base+article)
    assert.equal(await page.locator('.photo-links a:visible').count(),8)
    assert.equal(await page.locator('.run-switch:visible,.load-study:visible,.locations button:visible').count(),0)
    await page.setViewportSize({width:320,height:570})
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  await page.close()
  console.log(engine, mode, 'passed')
}

async function slow() {
  const page = await open()
  let release
  const gate = new Promise(resolve => { release = resolve })
  await page.route('**/stride.bin', async r => { await gate; await r.continue() })
  const motion = page.waitForRequest('**/stride.bin')
  await page.goto(base+article,{waitUntil:'domcontentloaded'})
  await motion
  const before = await page.locator('.stride').boundingBox()
  await page.locator('.walk-pose img').evaluate(img => img.decode())
  assert(!await page.locator('.stride canvas').isVisible())
  await page.locator('.walk-preview label').click()
  release()
  await page.getByRole('button',{name:'Play motion'}).waitFor()
  assert.deepEqual(await page.locator('.stride').boundingBox(),before)
  await page.getByRole('button',{name:'Play motion'}).click()
  await page.waitForFunction(() => document.querySelector('.stride input').value !== '7')
  await page.locator('.stride input').press('End')
  await page.getByRole('button',{name:'Play motion'}).waitFor()
  assert.equal(await page.inputValue('.stride input'),'179')
  await layout(page, 'live')
  await page.locator('.stride canvas').dispatchEvent('contextlost')
  await page.locator('.walk-pose img').waitFor()
  assert(await page.locator('.walk-stop').isChecked(), 'Keep the viewer paused after canvas loss')
  await page.close()
  console.log(engine, 'delayed data, controls, layout and canvas loss passed')
}

async function reduced() {
  const page = await open({reducedMotion:'reduce'})
  await page.addInitScript(() => { window.IntersectionObserver = window.ResizeObserver = undefined })
  await page.goto(base+'news')
  await page.getByRole('button',{name:'Play motion'}).waitFor()
  await page.setViewportSize({width:844,height:390})
  await page.waitForTimeout(250)
  assert.equal(await page.inputValue('.stride input'),'7')
  await page.route('**/stride.bin',r=>r.abort())
  await page.reload()
  await page.locator('.walk-pose img').evaluate(img => img.decode())
  assert(!await page.locator('.walk-loop').isVisible())
  await page.close()
  console.log(engine, 'reduced motion and missing observers passed')
}

async function interrupted() {
  const page = await open({javaScriptEnabled:false})
  const missing = page.waitForEvent('requestfailed', r => r.url().endsWith('walk-cycle.webp'))
  await page.route('**/walk-cycle.webp', r => r.abort())
  await page.goto(base+'news')
  await missing
  await page.locator('.walk-pose img').evaluate(img => img.decode())
  assert(await page.locator('.walk-pose img').isVisible())
  assert.equal(await page.locator('.walk-preview a').getAttribute('href'),'/watch-walk')
  await page.setViewportSize({width:568,height:320})
  await page.locator('.plain-menu summary').click()
  const menu = await page.locator('#nav').boundingBox()
  assert(menu.y+menu.height <= 321)
  await page.locator('#nav a').last().scrollIntoViewIfNeeded()
  await page.close()
  console.log(engine, 'interrupted preview and compact menu passed')
}

async function playback() {
  const page = await open()
  const movie = page.locator('#film video')
  const test = page.locator('.experiment video')
  const center = el => el.evaluate(video => video.scrollIntoView({block:'center',behavior:'instant'}))
  const away = () => page.evaluate(() => window.scrollTo({top:0,behavior:'instant'}))
  const waitPlaying = (selector, time=0) => page.waitForFunction(([selector,time]) => {
    const v = document.querySelector(selector)
    return v?.muted && !v.paused && v.currentTime > time
  }, [selector,time])
  await page.goto(base+article)
  await page.waitForSelector('html.interactive')
  await center(movie)
  await waitPlaying('#film video',.2)
  await away()
  await page.waitForFunction(() => document.querySelector('#film video').paused)
  const saved = await movie.evaluate(v=>v.currentTime)
  await page.waitForTimeout(180)
  assert(Math.abs(saved - await movie.evaluate(v=>v.currentTime)) < .04)
  await center(movie)
  await waitPlaying('#film video',saved+.1)
  await movie.evaluate(v=>v.pause())
  await away()
  await page.waitForTimeout(140)
  await center(movie)
  await page.waitForTimeout(240)
  assert(await movie.evaluate(v=>v.paused), 'Manual pause must persist')
  await center(test)
  await waitPlaying('.experiment video',.1)
  assert(+await page.inputValue('.load-plot input') > 0)
  const button = page.locator('.experiment .expand-film')
  const scroll = await page.evaluate(()=>scrollY)
  await button.click()
  await waitPlaying('.film-stage video',.2)
  assert(await test.evaluate(v=>v.paused))
  assert.equal(await page.locator('video').evaluateAll(videos=>videos.filter(v=>!v.paused).length),1)
  const at = await page.locator('.film-stage video').evaluate(v=>{v.pause();return v.currentTime})
  await page.waitForTimeout(100)
  await page.getByRole('button',{name:'Close video'}).click()
  await page.waitForURL(base+article)
  await page.waitForTimeout(240)
  assert(await test.evaluate(v=>v.paused))
  assert(Math.abs(at - await test.evaluate(v=>v.currentTime)) < .1)
  assert(Math.abs(at*50 - Number(await page.inputValue('.load-plot input'))) < 3)
  assert(Math.abs(scroll - await page.evaluate(()=>scrollY)) < 5)
  assert(await button.evaluate(el=>el === document.activeElement))
  for (const action of ['Escape','back','button']) {
    await button.click()
    await page.locator('dialog.film-player[open]').waitFor()
    if (action === 'Escape') await page.keyboard.press('Escape')
    else if (action === 'back') await page.goBack()
    else await page.locator('.film-bar button').first().click()
    await page.waitForURL(base+article)
    await page.locator('dialog.film-player').waitFor({state:'detached'})
  }
  await page.close()
  console.log(engine,'viewport playback, manual pause, graph sync and all player exits passed')
}

async function staticPlayer() {
  const page = await open({javaScriptEnabled:false})
  await page.goto(base+'news')
  await page.locator('.walk-preview a').click()
  await page.waitForURL(base+'watch-walk')
  assert.equal(await page.locator('.film-stage video').getAttribute('src'),'/news/stride.mp4')
  for (const [width,height] of [[280,620],[568,320],[1440,900]]) {
    await page.setViewportSize({width,height})
    for (const a of await page.locator('.film-bar a').all()) {
      const box = await a.boundingBox()
      assert(box.x >= 0 && box.y >= 0 && box.x+box.width <= width+1 && box.y+box.height <= height)
    }
  }
  await page.getByRole('link',{name:'Close video'}).click()
  await page.waitForURL(base+'news')
  await page.goto(base+article)
  await page.locator('a[href="/watch-fall"]').click()
  await page.locator('.film-bar a').first().click()
  await page.waitForURL(base+article+'#behavior')
  await page.close()
  console.log(engine,'script-free exits passed')
}

async function toolbar() {
  const page = await open({isMobile:true,reducedMotion:'reduce'})
  const cdp = await page.context().newCDPSession(page)
  for (const [path,selector] of [['news','.stride'],['','.stage, .chapter-stop']]) {
    await page.setViewportSize({width:390,height:760})
    await page.goto(base+path)
    await page.waitForSelector('html.interactive')
    await page.evaluate(()=>document.fonts.ready)
    const measure = () => page.locator(selector).evaluateAll(els=>els.map(el=>[el.offsetTop,el.offsetHeight]))
    const baseline = await measure()
    assert(baseline.length)
    await cdp.send('Emulation.setSmallViewportHeightDifferenceOverride',{difference:84})
    await page.setViewportSize({width:390,height:844})
    await page.waitForTimeout(180)
    assert.deepEqual(await measure(),baseline,'Toolbar collapse on '+path)
    await cdp.send('Emulation.setSmallViewportHeightDifferenceOverride',{difference:0})
    await page.setViewportSize({width:390,height:760})
    await page.waitForTimeout(180)
    assert.deepEqual(await measure(),baseline,'Toolbar expansion on '+path)
  }
  await page.close()
  console.log(engine, 'mobile toolbar passed')
}

try {
  browser = engine === 'brave' ? await chromium.launch({
    executablePath: process.env.BROWSER_PATH || '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
    ignoreDefaultArgs: ['--disable-extensions','--disable-component-update','--disable-background-networking'],
  }) : engine === 'chrome' ? await chromium.launch({channel:'chrome'}) : await ({firefox,webkit})[engine].launch()
  await playback()
  await staticPlayer()
  for (const mode of ['scripts','nojs','blocked','bad','denied','failed']) await fallback(mode)
  await interrupted()
  await slow()
  await reduced()
  if (browser.browserType() === chromium) await toolbar()
  assert.deepEqual(errors,[])
} finally {
  await browser?.close()
  await server.close()
}
