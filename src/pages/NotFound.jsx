import { Link } from 'react-router-dom'
import { PageHero, Arrow } from '../components/Shared'

export default function NotFound() {
  return (
    <PageHero label="Error 404" title="Page not found." photo="moon-surface">
      <Link to="/" className="inline">
        <Arrow direction="left" /> Return to homepage
      </Link>
    </PageHero>
  )
}
