import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Arrow, Label } from '../components/Shared'

// Public Web3Forms identifier from the current AxeomLabs contact form.
const formId = import.meta.env.VITE_WEB3FORMS_KEY || '8d069e2b-4ec5-4e29-94c2-0d8429647ba6'
const email = 'founder@axeomlabs.in'

export function Enquiry({ home = false }) {
  const [status, setStatus] = useState('idle')
  const pending = useRef(false)
  const Heading = home ? 'h2' : 'h1'
  async function submit(event) {
    event.preventDefault()
    if (pending.current) return
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form))
    if (data.botcheck) return
    pending.current = true
    setStatus('sending')
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 15000)
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: formId,
          from_name: 'AxeomLabs website',
          subject: '[AxeomLabs] ' + (data.subject?.trim() || 'Project enquiry'),
          name: data.name.trim(),
          email: data.email.trim(),
          message: data.message.trim(),
          botcheck: '',
        }),
      })
      if (!response.ok || (await response.json()).success !== true) throw new Error('Submission rejected')
      form.reset()
      setStatus('sent')
    } catch {
      setStatus('error')
    } finally {
      clearTimeout(timer)
      pending.current = false
    }
  }

  return (
    <section className={'enquiry band' + (home ? '' : ' standalone')} id="cta">
      <div className="wrap pair">
        <div>
          <Label>{home ? 'Build with us' : 'Contact'}</Label>
          <Heading>
            {home ? (
              <>
                Planning
                <br />
                a mission?
              </>
            ) : (
              'Get in touch.'
            )}
          </Heading>
          <p>
            {home
              ? 'Tell us where you’re headed and what your team needs to stay connected.'
              : 'Tell us about your mission, ask about our research or suggest a project we could work on together.'}{' '}
            We respond within 24 to 48 hours.
          </p>
          <a className="inline" href={'mailto:' + email}>
            {email} <Arrow direction="diagonal" />
          </a>
        </div>
        <form
          method="post"
          onSubmit={submit}
          aria-label="Contact form"
          aria-busy={status === 'sending'}
          onChange={() => {
            if (status === 'sent') setStatus('idle')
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
                placeholder="What is this about?"
                readOnly={status === 'sending'}
              />
            </label>
          )}
          <label>
            {home ? 'What are you trying to build?' : 'Message'}
            <textarea
              required
              name="message"
              rows="4"
              maxLength={5000}
              placeholder="Tell us about your project or idea"
              readOnly={status === 'sending'}
              onInput={(e) => e.target.setCustomValidity(e.target.value.trim() ? '' : 'Enter a message.')}
            />
          </label>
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
            We use Web3Forms to deliver your enquiry. <Link to="/privacy-policy">Privacy policy</Link>
          </small>
          <div role="status" aria-live="polite">
            {status === 'error' && (
              <>
                We couldn’t confirm delivery. Your message is still here. Try again or email{' '}
                <a href={'mailto:' + email}>{email}</a>.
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
