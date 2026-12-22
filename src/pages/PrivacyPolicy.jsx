import { useContactWorker } from '../contactProvider'
import { brandText } from '../components/brandText'
import LegalPage from '../components/LegalPage'
const COMPANY = 'AxeomLabs'
const EMAIL = 'founder@axeomlabs.in'

function PrivacyPolicy() {
  return (
    <LegalPage title="Privacy Policy">
      <h2>1. Introduction</h2>
      <p>
        {brandText(COMPANY)} ("we", "our", or "us") is committed to protecting your privacy. This Privacy Policy explains
        how we collect, use, disclose, and safeguard your information when you visit our website at
        {brandText('axeomlabs.in')} (the "Site").
      </p>
      <h2>2. Information We Collect</h2>
      <h3>2.1 Information You Provide</h3>
      <p>When you contact us via the form on our Site, we collect:</p>
      <ul>
        <li>Your name</li>
        <li>Your email address</li>
        <li>The subject, if provided, and content of your message</li>
      </ul>
      <p>This information is submitted voluntarily. You are not required to provide it.</p>

      <h3>2.2 Automatically Collected Information</h3>
      <p>
        Like most websites, our hosting provider may automatically collect certain technical information when
        you visit, including IP address, browser type, pages visited, and time stamps.
      </p>

      <h3>2.3 Cookies</h3>
      <p>
        This website does not set analytics or advertising cookies. Read our{' '}
        <a href="/cookie-policy" className="legal-link">
          Cookie Policy
        </a>
        .
      </p>

      <h2>3. How We Use Your Information</h2>
      <p>We use the information you provide solely to:</p>
      <ul>
        <li>Respond to your enquiry or message</li>
        <li>Communicate with you regarding your project or collaboration request</li>
      </ul>
      <p>
        We do not use your information for marketing purposes without your explicit consent. We do not sell
        your personal information. Our service providers process information to deliver the website and your
        messages.
      </p>

      <h2>4. Data Retention</h2>
      <p>
        We retain your personal information only for as long as necessary to respond to your enquiry. Once
        your enquiry is resolved, we may retain a record for up to 12 months for legitimate business purposes,
        after which it is deleted.
      </p>

      <h2>5. Data Security</h2>
      <p>
        We implement reasonable technical and organisational measures to protect your personal information.
        However, no method of transmission over the internet is 100% secure, and we cannot guarantee absolute
        security.
      </p>

      <h2>6. Third-Party Services</h2>
      {useContactWorker ? (
        <p>
          The website uses locally hosted fonts and images. When you submit an enquiry, our contact service
          validates the fields and sends your name, email address, subject and message to Brevo for delivery to
          our team. Your email address is used as the reply-to address so we can respond. Brevo processes the
          message under its <a href="https://www.brevo.com/legal/privacypolicy/">privacy policy</a>. The contact
          form also uses Cloudflare Turnstile to help detect automated submissions. Turnstile processes technical
          signals such as your IP address, browser information and the site key and origin. See the{' '}
          <a href="https://www.cloudflare.com/turnstile-privacy-policy/">Turnstile Privacy Addendum</a>.
        </p>
      ) : (
        <p>
          The website uses locally hosted fonts and images. Our hosting provider serves these files. When you
          submit the contact form, your browser sends the information you provide to Web3Forms for delivery to
          our team. See the <a href="https://web3forms.com/privacy">Web3Forms privacy policy</a>.
        </p>
      )}
      <h2>7. Your Rights</h2>
      <p>Depending on your location, you may have the following rights regarding your personal data:</p>
      <ul>
        <li>
          <strong>Right to access</strong> - request a copy of the personal data we hold about you
        </li>
        <li>
          <strong>Right to rectification</strong> - request correction of inaccurate data
        </li>
        <li>
          <strong>Right to erasure</strong> - request deletion of your personal data
        </li>
        <li>
          <strong>Right to object</strong> - object to processing of your personal data
        </li>
        <li>
          <strong>Right to withdraw consent</strong> - withdraw consent at any time where processing is based
          on consent
        </li>
      </ul>
      <p>
        To exercise any of these rights, please contact us at{' '}
        <a href={`mailto:${EMAIL}`} className="legal-link">
          {brandText(EMAIL)}
        </a>
        .
      </p>

      <h2>8. Children's Privacy</h2>
      <p>
        Our Site is not directed to children under the age of 13. We do not knowingly collect personal
        information from children. If you believe a child has provided us with personal information, please
        contact us and we will delete it promptly.
      </p>

      <h2>9. Changes to This Policy</h2>
      <p>
        We may update this Privacy Policy from time to time. We will notify you of any significant changes by
        updating the revision date at the top of this page. Continued use of the Site after any changes
        constitutes acceptance of the updated policy.
      </p>

      <h2>10. Contact Us</h2>
      <p>
        If you have any questions about this Privacy Policy or our data practices, please contact us:
        <br />
        <a href={`mailto:${EMAIL}`} className="legal-link">
          {brandText(EMAIL)}
        </a>
      </p>
    </LegalPage>
  )
}

export default PrivacyPolicy
