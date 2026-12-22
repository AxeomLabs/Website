const SITE_ORIGIN = 'https://www.axeomlabs.in'
const TURNSTILE_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify'
const BREVO_URL = 'https://api.brevo.com/v3/smtp/email'
const SENDER = 'founder@axeomlabs.in'
const RECIPIENT = 'founder@axeomlabs.in'
const MAX_BODY_BYTES = 8192
const MAX_BODY_READ_MS = 10000
const MAX = { name: 100, email: 254, subject: 150, message: 5000 }
const ADDRESS = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]{2,}$/u
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu
const IDEMPOTENCY_NAMESPACE = '6ba7b810-9dad-11d1-80b4-00c04fd430c8'
function hasHeaderControls(value) {
  return [...value].some((character) => {
    const code = character.charCodeAt(0)
    return code <= 31 || code === 127
  })
}

function hasMessageControls(value) {
  return [...value].some((character) => {
    const code = character.charCodeAt(0)
    return code <= 8 || code === 11 || code === 12 || (code >= 14 && code <= 31) || code === 127
  })
}

function response(request, status, data = null) {
  const origin = request.headers.get('Origin')
  const headers = new Headers({
    'Cache-Control': 'no-store',
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Vary': 'Origin',
  })
  if (origin === SITE_ORIGIN) {
    headers.set('Access-Control-Allow-Origin', SITE_ORIGIN)
    headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS')
    headers.set('Access-Control-Allow-Headers', 'Content-Type')
    headers.set('Access-Control-Max-Age', '600')
  }
  return new Response(data === null ? null : JSON.stringify(data), { status, headers })
}

export async function readBody(request, timeoutMs = MAX_BODY_READ_MS) {
  const declared = Number(request.headers.get('Content-Length') || 0)
  if (declared > MAX_BODY_BYTES) return { tooLarge: true }
  if (!request.body) return { invalid: true }
  const reader = request.body.getReader()
  const chunks = []
  let size = 0
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    void reader.cancel('Request body read timed out').catch(() => {})
  }, timeoutMs)
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (timedOut) return { timeout: true }
      if (done) break
      size += value.byteLength
      if (size > MAX_BODY_BYTES) {
        await reader.cancel()
        return { tooLarge: true }
      }
      chunks.push(value)
    }
    const joined = new Uint8Array(size)
    let offset = 0
    for (const chunk of chunks) {
      joined.set(chunk, offset)
      offset += chunk.byteLength
    }
    return { value: JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(joined)) }
  } catch {
    return timedOut ? { timeout: true } : { invalid: true }
  } finally {
    clearTimeout(timer)
  }
}

function validFields(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null
  const allowed = new Set(['name', 'email', 'subject', 'message', 'turnstileToken', 'botcheck', 'requestId'])
  if (Object.keys(body).some((key) => !allowed.has(key))) return null
  if (typeof body.name !== 'string' || typeof body.email !== 'string' || typeof body.message !== 'string') return null
  if (body.subject !== undefined && typeof body.subject !== 'string') return null
  if (body.turnstileToken !== undefined && typeof body.turnstileToken !== 'string') return null
  if (body.botcheck !== undefined && typeof body.botcheck !== 'string') return null
  if (typeof body.requestId !== 'string' || !UUID.test(body.requestId)) return null

  const name = body.name.trim()
  const email = body.email.trim()
  const subject = (body.subject || 'Project enquiry').trim() || 'Project enquiry'
  const message = body.message.trim()
  if (!name || name.length > MAX.name || hasHeaderControls(name)) return null
  if (!email || email.length > MAX.email || hasHeaderControls(email) || !ADDRESS.test(email)) return null
  if (!subject || subject.length > MAX.subject || hasHeaderControls(subject)) return null
  if (!message || message.length > MAX.message || hasMessageControls(message)) return null
  if (typeof body.turnstileToken !== 'string' || !body.turnstileToken || body.turnstileToken.length > 2048) return null
  return { name, email, subject, message, token: body.turnstileToken, botcheck: body.botcheck || '', requestId: body.requestId }
}

async function verifyTurnstile(token, ip, env) {
  if (!env.TURNSTILE_SECRET) return false
  try {
    const result = await fetch(TURNSTILE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ secret: env.TURNSTILE_SECRET, response: token, remoteip: ip }),
      signal: AbortSignal.timeout(8000),
    })
    if (!result.ok) return false
    const data = await result.json()
    return data.success === true && data.hostname === 'www.axeomlabs.in' && data.action === 'contact'
  } catch {
    return false
  }
}

function uuidBytes(uuid) {
  return Uint8Array.from(uuid.replaceAll('-', '').match(/.{2}/gu), (byte) => Number.parseInt(byte, 16))
}

async function idempotencyKey(fields) {
  const payload = JSON.stringify([fields.requestId, fields.name, fields.email, fields.subject, fields.message])
  const name = new TextEncoder().encode(payload)
  const namespace = uuidBytes(IDEMPOTENCY_NAMESPACE)
  const input = new Uint8Array(namespace.length + name.length)
  input.set(namespace)
  input.set(name, namespace.length)
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-1', input))
  digest[6] = (digest[6] & 0x0f) | 0x50
  digest[8] = (digest[8] & 0x3f) | 0x80
  const hex = [...digest.slice(0, 16)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

async function sendNotification(fields, env) {
  if (!env.BREVO_API_KEY) return false
  const content = [
    'New enquiry from the AxeomLabs website',
    '',
    `Name: ${fields.name}`,
    `Email: ${fields.email}`,
    `Subject: ${fields.subject}`,
    '',
    fields.message,
  ].join('\n')
  try {
    const result = await fetch(BREVO_URL, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'api-key': env.BREVO_API_KEY,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        sender: { name: 'AxeomLabs Website', email: SENDER },
        to: [{ email: RECIPIENT }],
        replyTo: { email: fields.email, name: fields.name },
        headers: { idempotencyKey: await idempotencyKey(fields) },
        subject: `[AxeomLabs] ${fields.subject}`,
        textContent: content,
      }),
      signal: AbortSignal.timeout(10000),
    })
    if (result.ok) return true
    if (result.status === 400) {
      try {
        return (await result.json()).code === 'duplicate_parameter'
      } catch {
        return false
      }
    }
    return false
  } catch {
    return false
  }
}

async function allowedByIpRateLimit(request, env) {
  const ip = request.headers.get('CF-Connecting-IP') || 'unknown'
  if (!env.CONTACT_IP_LIMIT) return null
  try {
    return (await env.CONTACT_IP_LIMIT.limit({ key: `contact:${ip}` })).success
  } catch {
    return null
  }
}

async function allowedBySendRateLimit(env) {
  if (!env.CONTACT_SEND_LIMIT) return null
  try {
    return (await env.CONTACT_SEND_LIMIT.limit({ key: 'contact:all' })).success
  } catch {
    return null
  }
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin')
    if (origin !== SITE_ORIGIN) return response(request, 403, { success: false })
    const url = new URL(request.url)
    if (url.pathname !== '/contact' || url.search) return response(request, 404, { success: false })
    if (request.method === 'OPTIONS') return response(request, 204)
    if (request.method !== 'POST') return response(request, 405, { success: false })
    if (!/^application\/json(?:\s*;|$)/iu.test(request.headers.get('Content-Type') || '')) {
      return response(request, 415, { success: false })
    }
    const ipRateAllowed = await allowedByIpRateLimit(request, env)
    if (ipRateAllowed === null) return response(request, 503, { success: false })
    if (!ipRateAllowed) return response(request, 429, { success: false })

    const parsed = await readBody(request)
    if (parsed.timeout) return response(request, 408, { success: false })
    if (parsed.tooLarge) return response(request, 413, { success: false })
    if (parsed.invalid) return response(request, 400, { success: false })
    const fields = validFields(parsed.value)
    if (!fields) return response(request, 400, { success: false })
    if (fields.botcheck) return response(request, 200, { success: true })

    const ip = request.headers.get('CF-Connecting-IP') || undefined
    if (!(await verifyTurnstile(fields.token, ip, env))) return response(request, 400, { success: false })
    const sendRateAllowed = await allowedBySendRateLimit(env)
    if (sendRateAllowed === null) return response(request, 503, { success: false })
    if (!sendRateAllowed) return response(request, 429, { success: false })
    if (!(await sendNotification(fields, env))) return response(request, 502, { success: false })
    return response(request, 200, { success: true })
  },
}
