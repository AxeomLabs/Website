import test from 'node:test'
import assert from 'node:assert/strict'
import worker, { readBody } from '../index.js'

const origin = 'https://www.axeomlabs.in'
const secret = 'test-turnstile-secret'
const apiKey = 'test-brevo-key'

function environment({ ipRate = true, sendRate = true } = {}) {
  const calls = { verify: 0, mail: 0, message: null, idempotencyKeys: [], ipLimit: 0, sendLimit: 0 }
  const ipLimiter = { limit: async () => { calls.ipLimit++; return { success: ipRate } } }
  const sendLimiter = { limit: async () => { calls.sendLimit++; return { success: sendRate } } }
  return {
    calls,
    env: {
      TURNSTILE_SECRET: secret,
      BREVO_API_KEY: apiKey,
      CONTACT_IP_LIMIT: ipLimiter,
      CONTACT_SEND_LIMIT: sendLimiter,
    },
  }
}

function validBody(overrides = {}) {
  return {
    name: 'Test User',
    email: 'test@example.com',
    subject: 'Safety test',
    message: 'This is mocked. Do not deliver.',
    turnstileToken: 'mock-token',
    requestId: 'a1b2c3d4-e5f6-4a1b-8c2d-3e4f5a6b7c8d',
    ...overrides,
  }
}

function installFetch(calls, { tokenValid = true, emailStatus = 201 } = {}) {
  const oldFetch = globalThis.fetch
  globalThis.fetch = async (url, options) => {
    if (url === 'https://challenges.cloudflare.com/turnstile/v0/siteverify') {
      calls.verify++
      const payload = JSON.parse(options.body)
      assert.equal(payload.secret, secret)
      assert.equal(payload.response, 'mock-token')
      return Response.json({
        success: tokenValid,
        hostname: 'www.axeomlabs.in',
        action: 'contact',
      })
    }
    if (url === 'https://api.brevo.com/v3/smtp/email') {
      calls.mail++
      calls.message = JSON.parse(options.body)
      calls.idempotencyKeys.push(calls.message.headers.idempotencyKey)
      assert.equal(options.headers['api-key'], apiKey)
      return new Response(null, { status: emailStatus })
    }
    throw new Error(`Unexpected external request: ${url}`)
  }
  return () => { globalThis.fetch = oldFetch }
}

function request(body, { method = 'POST', originHeader = origin, headers = {}, path = '/contact' } = {}) {
  return new Request('https://forms.axeomlabs.in' + path, {
    method,
    headers: {
      Origin: originHeader,
      'Content-Type': 'application/json',
      'CF-Connecting-IP': '203.0.113.4',
      ...headers,
    },
    body: body === null ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  })
}

test('valid submission is validated and delivered only to the fixed company inbox', async () => {
  const { env, calls } = environment()
  const restore = installFetch(calls)
  try {
    const result = await worker.fetch(request(validBody()), env)
    assert.equal(result.status, 200)
    assert.deepEqual(await result.json(), { success: true })
    assert.equal(calls.verify, 1)
    assert.equal(calls.mail, 1)
    assert.deepEqual(calls.message.to, [{ email: 'founder@axeomlabs.in' }])
    assert.deepEqual(calls.message.replyTo, { email: 'test@example.com', name: 'Test User' })
    assert.match(calls.message.headers.idempotencyKey, /^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu)
    assert.notEqual(calls.message.headers.idempotencyKey, validBody().requestId)
    assert.equal(calls.message.sender.email, 'founder@axeomlabs.in')
  } finally {
    restore()
  }
})

test('oversized payload is rejected before verification or email delivery', async () => {
  const { env, calls } = environment()
  const restore = installFetch(calls)
  try {
    const result = await worker.fetch(request(JSON.stringify(validBody({ message: 'x'.repeat(9000) }))), env)
    assert.equal(result.status, 413)
    assert.equal(calls.verify, 0)
    assert.equal(calls.mail, 0)
  } finally {
    restore()
  }
})

test('a stalled request body is cancelled at the read deadline', async () => {
  let cancelled = false
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('{"partial":'))
    },
    cancel() {
      cancelled = true
    },
  })
  const slow = new Request('https://forms.axeomlabs.in/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: stream,
    duplex: 'half',
  })
  assert.deepEqual(await readBody(slow, 20), { timeout: true })
  assert.equal(cancelled, true)
})

test('server-side field limits and control-character rules are enforced', async () => {
  const cases = [
    { name: 'x'.repeat(101) },
    { email: 'x'.repeat(255) + '@example.com' },
    { subject: 'line one\r\nBcc: victim@example.com' },
    { requestId: 'not-a-uuid' },
    { message: 'x'.repeat(5001) },
    { unexpected: 'field' },
  ]
  for (const fields of cases) {
    const { env, calls } = environment()
    const restore = installFetch(calls)
    try {
      const result = await worker.fetch(request(validBody(fields)), env)
      assert.equal(result.status, 400)
      assert.equal(calls.verify, 0)
      assert.equal(calls.mail, 0)
    } finally {
      restore()
    }
  }
})

test('a provider idempotency replay is reported as success without a duplicate delivery', async () => {
  const { env, calls } = environment()
  const restore = installFetch(calls, { emailStatus: 400 })
  const original = globalThis.fetch
  globalThis.fetch = async (url, options) => {
    if (url === 'https://challenges.cloudflare.com/turnstile/v0/siteverify') {
      calls.verify++
      return Response.json({ success: true, hostname: 'www.axeomlabs.in', action: 'contact' })
    }
    if (url === 'https://api.brevo.com/v3/smtp/email') {
      calls.mail++
      calls.message = JSON.parse(options.body)
      return Response.json({ code: 'duplicate_parameter', message: 'Duplicate idempotency key' }, { status: 400 })
    }
    throw new Error(`Unexpected external request: ${url}`)
  }
  try {
    const result = await worker.fetch(request(validBody()), env)
    assert.equal(result.status, 200)
    assert.equal(calls.mail, 1)
  } finally {
    globalThis.fetch = original
    restore()
  }
})

test('same request ID with changed content receives a different idempotency key', async () => {
  const { env, calls } = environment()
  const restore = installFetch(calls)
  try {
    const first = await worker.fetch(request(validBody()), env)
    const second = await worker.fetch(request(validBody({ message: 'A different enquiry with the same client ID.' })), env)
    assert.equal(first.status, 200)
    assert.equal(second.status, 200)
    assert.equal(calls.idempotencyKeys.length, 2)
    assert.notEqual(calls.idempotencyKeys[0], calls.idempotencyKeys[1])
  } finally {
    restore()
  }
})

test('invalid Turnstile token never sends a notification', async () => {
  const { env, calls } = environment()
  const restore = installFetch(calls, { tokenValid: false })
  try {
    const result = await worker.fetch(request(validBody()), env)
    assert.equal(result.status, 400)
    assert.equal(calls.sendLimit, 0)
    assert.equal(calls.mail, 0)
  } finally {
    restore()
  }
})

test('honeypot and rate-limited requests do not send email', async () => {
  {
    const { env, calls } = environment()
    const restore = installFetch(calls)
    try {
      const result = await worker.fetch(request(validBody({ botcheck: 'filled' })), env)
      assert.equal(result.status, 200)
      assert.equal(calls.verify, 0)
      assert.equal(calls.mail, 0)
      assert.equal(calls.sendLimit, 0)
    } finally { restore() }
  }
  {
    const { env, calls } = environment({ ipRate: false })
    const restore = installFetch(calls)
    try {
      const result = await worker.fetch(request(validBody()), env)
      assert.equal(result.status, 429)
      assert.equal(calls.verify, 0)
      assert.equal(calls.mail, 0)
      assert.equal(calls.sendLimit, 0)
    } finally { restore() }
  }
  {
    const { env, calls } = environment({ sendRate: false })
    const restore = installFetch(calls)
    try {
      const result = await worker.fetch(request(validBody()), env)
      assert.equal(result.status, 429)
      assert.equal(calls.verify, 1)
      assert.equal(calls.sendLimit, 1)
      assert.equal(calls.mail, 0)
    } finally { restore() }
  }
})

test('a missing IP rate-limit binding fails closed before verification', async () => {
  const { env, calls } = environment()
  delete env.CONTACT_IP_LIMIT
  const restore = installFetch(calls)
  try {
    const result = await worker.fetch(request(validBody()), env)
    assert.equal(result.status, 503)
    assert.equal(calls.verify, 0)
    assert.equal(calls.mail, 0)
  } finally { restore() }
})

test('a missing send-rate-limit binding fails closed after verification and before email', async () => {
  const { env, calls } = environment()
  delete env.CONTACT_SEND_LIMIT
  const restore = installFetch(calls)
  try {
    const result = await worker.fetch(request(validBody()), env)
    assert.equal(result.status, 503)
    assert.equal(calls.verify, 1)
    assert.equal(calls.sendLimit, 0)
    assert.equal(calls.mail, 0)
  } finally {
    restore()
  }
})

test('untrusted origins and methods are rejected', async () => {
  const { env, calls } = environment()
  const restore = installFetch(calls)
  try {
    const foreign = await worker.fetch(request(validBody(), { originHeader: 'https://attacker.example' }), env)
    assert.equal(foreign.status, 403)
    const method = await worker.fetch(request(null, { method: 'GET' }), env)
    assert.equal(method.status, 405)
    assert.equal(calls.verify, 0)
    assert.equal(calls.mail, 0)
  } finally {
    restore()
  }
})

test('only the contact path without query parameters is served', async () => {
  const { env, calls } = environment()
  const restore = installFetch(calls)
  try {
    for (const path of ['/', '/wp-login.php', '/contact/', '/contact?email=test%40example.com']) {
      const result = await worker.fetch(request(validBody(), { path }), env)
      assert.equal(result.status, 404)
    }
    assert.equal(calls.verify, 0)
    assert.equal(calls.mail, 0)
  } finally {
    restore()
  }
})
