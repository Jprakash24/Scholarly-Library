import { Link } from 'react-router-dom'
import { P } from '../routes/appPaths'
import './LandingPage.css'

const features = [
  ['M4 4h4v16H4z M10 4h3v16h-3z M15 5l4-1 4 15-4 1z', 'Browse the catalog', 'Explore books, notes and past exam papers in one place.'],
  ['M18 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M16 15l6 6', 'Narrow your search', 'Filter by category or material type to find what you need.'],
  ['M6 3h12v18l-6-4-6 4z', 'Save for later', 'Bookmark useful materials and return to them from your dashboard.'],
  ['M3 11a9 9 0 1 1 2 7 M3 5v6h6 M12 7v6l4 2', 'Track your loans', 'Check your current loans and review your borrowing history.'],
]

const stats = [
  { value: '10+', label: 'Materials' },
  { value: '5+', label: 'Active Members' },
  { value: '3 Types', label: 'Books · Notes · PYQs' },
  { value: '24/7', label: 'Access' },
]


function Brand() {
  return <span className="sch-brand">
    <svg width="32" height="32" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
      <path d="M2 7Q9 6 15 11V27Q9 22 2 23ZM30 7Q23 6 17 11V27Q23 22 30 23ZM16 0Q16 5 21 5Q16 5 16 10Q16 5 11 5Q16 5 16 0"/>
    </svg>
    Scholarly
  </span>
}

export default function LandingPage() {
  return (
    <div className="sch-home">
      <header>
        <nav>
          <Brand />
          <a className="sch-about" href="#features">Features</a>
          <Link to={P.login}>Sign in</Link>
          <Link className="sch-button" to={P.signup}>Get started</Link>
        </nav>
      </header>
      <main>
        <section className="sch-hero">
          <div>
            <p className="sch-label">Your digital library</p>
            <h1>Every book.<br/>Every note.<br/><em>Within reach.</em></h1>
            <p className="sch-intro">Find books, study notes and past exam papers in your institution’s library. Save your favorites and keep track of what you borrow.</p>
            <div className="sch-actions">
              <Link className="sch-button" to={P.signup}>Join for free <span aria-hidden="true">→</span></Link>
              <Link to={P.login}>Sign in</Link>
            </div>
          </div>
          <img src="/reading.svg" width="520" height="480" alt="" />
        </section>
        <dl>
          {stats.map(({value,label}) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
        </dl>
        <section id="features">
          <h2>Using Scholarly</h2>
          <div className="sch-grid">
            {features.map(([path,title,description]) => (
              <article key={title}>
                <svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={path}/></svg>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
      <footer>
        <span>© {new Date().getFullYear()} Scholarly</span>
        <Link to={P.login}>Sign in</Link>
        <Link to={P.signup}>Create account</Link>
      </footer>
    </div>
  )
}
