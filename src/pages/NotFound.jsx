import { Link } from 'react-router-dom'
import { PageHero, Arrow } from '../components/Shared'

export default function NotFound() {
  return (
    <PageHero label="Error 404" title="Page not found." photo="moon-surface">
      <Link to="/" className="inline">
        <Arrow direction="left" /> Back to the lab
      </Link>
    </PageHero>
  )
}
