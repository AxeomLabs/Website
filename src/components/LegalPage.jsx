import { NavLink } from 'react-router-dom'
import { Label } from './Shared'

export default function LegalPage({ title, children, updated = '12 December 2026' }) {
  return (
    <article className="legal wrap">
      <Label>Legal</Label>
      <h1>{title}</h1>
      <p>Updated {updated}</p>
      <div className="split">
        <nav aria-label="Policies">
          <NavLink to="/privacy-policy">Privacy Policy</NavLink>
          <NavLink to="/terms-of-service">Terms of Service</NavLink>
          <NavLink to="/cookie-policy">Cookie Policy</NavLink>
        </nav>
        <div className="legal-body">{children}</div>
      </div>
    </article>
  )
}
