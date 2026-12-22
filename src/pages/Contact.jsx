import { brandText } from '../components/brandText'
import { useRef, useState } from 'react'
import { getContactToken } from '../contactSecurity'
import { useContactWorker } from '../contactProvider'
import { Link } from 'react-router-dom'
import { Arrow, Label } from '../components/Shared'

// Public Web3Forms identifier from the current AxeomLabs contact form.
const formId = import.meta.env.VITE_WEB3FORMS_KEY || '8d069e2b-4ec5-4e29-94c2-0d8429647ba6'
const contactEndpoint = useContactWorker ? 'https://forms.axeomlabs.in/contact' : 'https://api.web3forms.com/submit'
const turnstileSitekey = import.meta.env.VITE_TURNSTILE_SITE_KEY || ''
const email = 'founder@axeomlabs.in'

export function Enquiry({ home = false }) {
  const [status, setStatus] = useState('idle')
  const pending = useRef(false)
  const requestId = useRef(null)
  const turnstileHost = useRef(null)
  const Heading = home ? 'h2' : 'h1'
  async function submit(event) {
    event.preventDefault()
    if (pending.current) return
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form))
    if (data.botcheck) return
    pending.current = true
    setStatus('sending')
    try {
      const subject = data.subject?.trim() || 'Project enquiry'
      const fields = { name: data.name.trim(), email: data.email.trim(), message: data.message.trim(), botcheck: '' }
      // Pick one provider at build time. Never retry a submission with a different service.
      let payload
      if (useContactWorker) {
        requestId.current ||= crypto.randomUUID()
        const turnstileToken = await getContactToken(turnstileHost.current, turnstileSitekey)
        payload = { ...fields, subject, turnstileToken, requestId: requestId.current }
      } else {
        payload = { ...fields, access_key: formId, from_name: 'AxeomLabs website', subject: '[AxeomLabs] ' + subject }
      }
      const response = await fetch(contactEndpoint, {
        method: 'POST',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: AbortSignal.timeout(30000),
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!response.ok || (await response.json()).success !== true) throw new Error('Submission rejected')
      form.reset()
      requestId.current = null
      setStatus('sent')
    } catch {
      setStatus('error')
    } finally {
      pending.current = false
    }
  }

  return (
    <section className={'enquiry band' + (home ? '' : ' standalone')} id="cta">
      <div className="wrap pair">
        <div>
          <Label>{home ? 'Contact' : 'AxeomLabs'}</Label>
          <Heading>{home ? 'Enquiries' : 'Contact us'}</Heading>
          <p>
            We welcome enquiries about mission requirements, research collaborations and partnerships.
          </p>
          <a className="inline" href={'mailto:' + email}>
            {brandText(email)} <Arrow direction="diagonal" />
          </a>
        </div>
        <form
          method="post"
          onSubmit={submit}
          aria-label="Contact form"
          aria-busy={status === 'sending'}
          onChange={() => {
            if (status === 'sent') setStatus('idle')
            if (status === 'error') requestId.current = null
          }}
        >
          <label>
            Name
            <input
              required
              name="name"
              autoComplete="name"
              pattern=".*\S.*"
              maxLength={100}
              placeholder="Your full name"
              readOnly={status === 'sending'}
            />
          </label>
          <label>
            Email
            <input
              required
              name="email"
              type="email"
              autoComplete="email"
              maxLength={254}
              placeholder="you@example.com"
              readOnly={status === 'sending'}
            />
          </label>
          {!home && (
            <label>
              Subject
              <input
                required
                name="subject"
                pattern=".*\S.*"
                maxLength={150}
                placeholder="Subject of your enquiry"
                readOnly={status === 'sending'}
              />
            </label>
          )}
          <label>
            Message
            <textarea
              required
              name="message"
              rows="4"
              maxLength={5000}
              placeholder="Describe your enquiry"
              readOnly={status === 'sending'}
              onInput={(e) => e.target.setCustomValidity(e.target.value.trim() ? '' : 'Enter a message.')}
            />
          </label>
          {useContactWorker && <div className="turnstile-host" ref={turnstileHost} aria-hidden="true" />}
          <input
            type="checkbox"
            name="botcheck"
            hidden
            tabIndex={-1}
            autoComplete="off"
            aria-label="Leave this blank"
          />
          <button className="btn" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending…' : 'Send message'} <Arrow />
          </button>
          <small>
            We use {useContactWorker ? 'Cloudflare Turnstile and Brevo to protect and deliver' : 'Web3Forms to deliver'} your enquiry. <Link to="/privacy-policy">Privacy policy</Link>
          </small>
          <div role="status" aria-live="polite">
            {status === 'error' && (
              <>
                We couldn’t confirm delivery. Please try again or email{' '}
                <a href={'mailto:' + email}>{brandText(email)}</a>.
              </>
            )}
            {status === 'sent' && 'Thank you. Your message was submitted.'}
          </div>
        </form>
      </div>
    </section>
  )
}

export default function Contact() {
  return <Enquiry />
}
