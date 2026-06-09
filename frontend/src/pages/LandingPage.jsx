import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import './LandingPage.css'

export default function LandingPage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  const handleCTA = () => navigate(isAuthenticated ? '/app/dashboard' : '/auth')

  return (
    <div className="landing">
      {/* Hero */}
      <div className="landing-hero">
        <div className="landing-overlay" />

        <nav className="landing-nav">
          <div className="landing-logo">
            <span className="landing-logo-mark">₣</span>
            <span className="landing-logo-text">Finance Tracker</span>
          </div>
          <button className="landing-nav-btn" onClick={() => navigate('/auth')}>
            Sign in
          </button>
        </nav>

        <div className="landing-center">
          <div className="landing-vt-badge">
            <span className="vt-dot" />
            Virginia Tech · Hokies
          </div>

          <div className="landing-card">
            <h1 className="landing-headline">
              Finance for<br />
              <span className="landing-headline-accent">Students.</span>
            </h1>
            <p className="landing-sub">
              Track spending, manage accounts, and build real financial habits —
              built by a Hokie, for Hokies.
            </p>
            <button className="landing-cta" onClick={handleCTA}>
              Take Control of Your Finances Today
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        <div className="landing-scroll-hint">
          <div className="scroll-line" />
          <span>Scroll to learn more</span>
        </div>
      </div>

      {/* Features */}
      <section className="landing-features">
        <p className="features-eyebrow">Built for your lifestyle</p>
        <h2 className="features-heading">Everything you need to stay on top of your money</h2>

        <div className="features-grid">
          {FEATURES.map((f) => (
            <div key={f.title} className="feature-card">
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="landing-bottom">
        <h2>Ready to take control?</h2>
        <p>Join thousands of students building smarter financial habits.</p>
        <button className="landing-cta landing-cta-light" onClick={handleCTA}>
          Create your free account
        </button>
      </section>

      <footer className="landing-footer">
        <span>© {new Date().getFullYear()} Finance Tracker · Virginia Tech</span>
        <span className="vt-pride">Go Hokies 🦃</span>
      </footer>
    </div>
  )
}

const FEATURES = [
  {
    icon: (
      <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <path d="M2 10h20" />
      </svg>
    ),
    title: 'Multiple Accounts',
    desc: 'Connect checking, savings, credit cards, and cash all in one place.',
  },
  {
    icon: (
      <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
        <path d="M7 16V4m0 0L3 8m4-4 4 4M17 8v12m0 0 4-4m-4 4-4-4" />
      </svg>
    ),
    title: 'Transaction Tracking',
    desc: 'Log income and expenses with categories to see exactly where your money goes.',
  },
  {
    icon: (
      <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
        <path d="M3 3v18h18" />
        <path d="M18 9l-5 5-4-4-4 4" />
      </svg>
    ),
    title: 'Live Dashboard',
    desc: 'At-a-glance totals for income, expenses, and net worth — always up to date.',
  },
  {
    icon: (
      <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
        <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
        <circle cx="7" cy="7" r="1.5" fill="currentColor" stroke="none" />
      </svg>
    ),
    title: 'Smart Categories',
    desc: 'Organize spending into custom categories to understand your habits over time.',
  },
]
