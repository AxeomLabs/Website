import { brandText } from './components/brandText'
import useSEO from './hooks/useSEO'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Arrow } from './components/Shared'

const navigation = [
  ['/', 'Overview'],
  ['/systems', 'Systems'],
  ['/research', 'Research'],
  ['/robotics', 'Robotics'],
  ['/news', 'News & Events'],
  ['/founders', 'Founders'],
]

function Brand() {
  return (
    <Link className="brand" to="/" aria-label="AxeomLabs home">
      {brandText('AxeomLabs')}
    </Link>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const toggle = useRef(null)
  useEffect(() => {
    function scroll() {
      setScrolled(window.scrollY > 20)
    }
    scroll()
    window.addEventListener('scroll', scroll, { passive: true })
    return () => window.removeEventListener('scroll', scroll)
  }, [])
  useEffect(() => {
    if (!open) return
    const outside = (e) => {
      if (!e.target.closest('header')) setOpen(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [open])
  return (
    <header
      className={(scrolled ? 'scrolled' : '') + (open ? ' menu-open' : '')}
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') {
          setOpen(false)
          toggle.current.focus()
        }
      }}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <div className="wrap nav">
        <Brand />
        <button
          ref={toggle}
          className="toggle"
          aria-controls="nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <span />
          <span />
        </button>
        <details className="plain-menu">
          <summary aria-label="Menu" aria-controls="nav">
            <span />
            <span />
          </summary>
        </details>
        <nav id="nav" aria-label="Main">
          {navigation.map(([path, title]) => (
            <NavLink key={path} to={path} end>
              {title}
            </NavLink>
          ))}
        </nav>
        <NavLink to="/contact" className="contact-link">
          Contact <Arrow direction="diagonal" size={17} />
        </NavLink>
      </div>
    </header>
  )
}

function Footer({ contact }) {
  return (
    <footer>
      <div className="wrap">
        {!contact && (
          <Link className="footer-invite" to="/contact">
            <span>Contact {brandText('AxeomLabs')}</span> <Arrow direction="diagonal" size={60} />
          </Link>
        )}
        <div className="footer-nav">
          <div>
            <Brand />
            <p>
              Infrastructure beyond Earth.
              <br />
              Est. 2024.
            </p>
            <a href="mailto:founder@axeomlabs.in">{brandText('founder@axeomlabs.in')}</a>
          </div>
          <nav aria-label="Explore">
            <h2 className="mono">Explore</h2>
            {navigation.slice(1).map(([path, title]) => (
              <Link key={path} to={path}>
                {title}
              </Link>
            ))}
            <Link to="/contact">Contact</Link>
          </nav>
          <nav aria-label="Connect">
            <h2 className="mono">Connect</h2>
            <a href="https://www.linkedin.com/company/axeomlabs">
              LinkedIn <Arrow size={14} direction="diagonal" />
            </a>
            <a href="https://github.com/AxeomLabs">
              GitHub <Arrow size={14} direction="diagonal" />
            </a>
            <a href="https://x.com/axeomlabs">
              X <Arrow size={14} direction="diagonal" />
            </a>
          </nav>
          <nav aria-label="Legal">
            <h2 className="mono">Legal</h2>
            <Link to="/privacy-policy">Privacy Policy</Link>
            <Link to="/terms-of-service">Terms of Service</Link>
            <Link to="/cookie-policy">Cookie Policy</Link>
          </nav>
        </div>
        <div className="credits">
          <span>© {new Date().getFullYear()} {brandText('AxeomLabs')}. All rights reserved.</span>
          <a href="#top">
            Back to top <Arrow direction="up" size={17} />
          </a>
        </div>
      </div>
    </footer>
  )
}

export default function Layout() {
  const { pathname, hash, key } = useLocation()
  useSEO(pathname)
  useLayoutEffect(() => {
    document.documentElement.classList.add('interactive')
    return () => document.documentElement.classList.remove('interactive')
  }, [])
  useLayoutEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
    else if (key !== 'default') window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash, key])
  return (
    <div id="top">
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Header key={key} />
      <main id="main">
        <Outlet />
      </main>
      <Footer contact={pathname === '/' || pathname === '/contact'} />
    </div>
  )
}
