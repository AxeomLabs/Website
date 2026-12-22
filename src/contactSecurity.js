let turnstileScript

function loadTurnstile() {
  if (window.turnstile) return Promise.resolve(window.turnstile)
  if (!turnstileScript) {
    turnstileScript = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'
      script.async = true
      script.defer = true
      script.dataset.contactTurnstile = 'true'
      const finish = (api) => {
        clearTimeout(timer)
        script.onload = script.onerror = null
        if (api) resolve(api)
        else {
          script.remove()
          reject(new Error('Turnstile unavailable'))
        }
      }
      const timer = setTimeout(() => finish(null), 10000)
      script.onload = () => finish(window.turnstile)
      script.onerror = () => finish(null)
      document.head.append(script)
    }).catch((error) => {
      turnstileScript = undefined
      throw error
    })
  }
  return turnstileScript
}

export async function getContactToken(host, sitekey) {
  if (!host || !sitekey) throw new Error('Contact verification is not configured')
  const turnstile = await loadTurnstile()
  return new Promise((resolve, reject) => {
    let widgetId
    let settled = false
    const cleanup = () => {
      clearTimeout(timer)
      if (widgetId !== undefined) turnstile.remove(widgetId)
      host.replaceChildren()
    }
    const finish = (callback, value) => {
      if (settled) return
      settled = true
      cleanup()
      callback(value)
    }
    const timer = setTimeout(() => finish(reject, new Error('Contact verification timed out')), 15000)
    try {
      widgetId = turnstile.render(host, {
        sitekey,
        action: 'contact',
        execution: 'execute',
        size: 'invisible',
        callback: (token) => finish(resolve, token),
        'error-callback': () => finish(reject, new Error('Contact verification failed')),
        'expired-callback': () => finish(reject, new Error('Contact verification expired')),
        'timeout-callback': () => finish(reject, new Error('Contact verification timed out')),
      })
      turnstile.execute(widgetId)
    } catch (error) {
      finish(reject, error)
    }
  })
}
