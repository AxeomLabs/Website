import test from 'node:test'
import assert from 'node:assert/strict'
import { getContactToken } from '../src/contactSecurity.js'

test('blocked and stalled script loads both allow a fresh verified retry', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const scripts = []
  const host = { replaceChildren() {} }
  globalThis.window = {}
  globalThis.document = {
    createElement: () => ({ dataset: {}, remove() { this.removed = true } }),
    head: { append: script => scripts.push(script) },
  }
  t.after(() => {
    delete globalThis.window
    delete globalThis.document
  })

  const blocked = getContactToken(host, 'test')
  scripts[0].onerror()
  await assert.rejects(blocked, /unavailable/)
  assert.equal(scripts[0].removed, true)

  const stalled = getContactToken(host, 'test')
  t.mock.timers.tick(10000)
  await assert.rejects(stalled, /unavailable/)
  assert.equal(scripts[1].removed, true)
  assert.equal(scripts[1].onload, null)

  const retry = getContactToken(host, 'test')
  let widget
  window.turnstile = {
    render: (_, options) => { widget = options; return 'widget' },
    execute: () => widget.callback('verified'),
    remove() {},
  }
  scripts[2].onload()
  assert.equal(await retry, 'verified')
  assert.equal(widget.execution, 'execute')
  assert.equal(widget.action, 'contact')
})
