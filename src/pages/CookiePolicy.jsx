import { useContactWorker } from '../contactProvider'
import { brandText } from '../components/brandText'
import LegalPage from '../components/LegalPage'
export default function CookiePolicy() {
  return (
    <LegalPage title="Cookie Policy">
      <h2>How this site works</h2>
      <p>
        The {brandText('AxeomLabs')} website does not set analytics or advertising cookies. You can read the site and explore
        the models without accepting cookies or creating an account.
      </p>
      <h2>Browser storage</h2>
      <p>
        Your browser may cache images, fonts and other files to make return visits faster. Interactive
        controls keep their state in memory while you use the page. We do not save your model movements or use
        them to identify you.
      </p>
      <h2>Other services</h2>
      {useContactWorker ? (
        <p>
          Cloudflare Turnstile loads when you submit an enquiry to help detect automated activity. It processes
          technical browser and connection signals for this security check. Brevo delivers the enquiry to our
          team. External sites linked from this website may have their own cookie policies. See our{' '}
          <a href="/privacy-policy">Privacy Policy</a> for details about contact information.
        </p>
      ) : (
        <p>
          We use Web3Forms when you submit an enquiry. External sites linked from this website may have their
          own cookie policies. See our <a href="/privacy-policy">Privacy Policy</a> for details about contact
          information.
        </p>
      )}
      <h2>Questions</h2>
      <p>
        Contact <a href="mailto:founder@axeomlabs.in">{brandText('founder@axeomlabs.in')}</a> with questions about this
        policy.
      </p>
    </LegalPage>
  )
}
