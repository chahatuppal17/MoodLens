import logo from '../assets/logo.jpg'
import mark from '../assets/mark.jpg'
import { CIRCLES } from '../lib/store.js'
const FLOW = [
  ['1', 'Choose your circles', 'Family, Friends, Partner. Pick one, two or all three.'],
  ['2', 'Add your people', 'Name, relationship and time zone. We create a private invite.'],
  ['3', 'They accept', 'They join by link or code. Nothing is shared until they do.'],
  ['4', 'Feel it both ways', 'Every pulse is mutual. You see them, they see you.'],
]
const PLANS = [
  [
    'Free',
    '$0',
    '',
    ['One circle: Family, Friends or Partner', 'Daily check-in', 'Gentle insights'],
    'Start free',
  ],
  [
    'Plus',
    '$4.99',
    ' /mo, billed yearly',
    [
      'Unlimited circles',
      'Tone Bridge & Golden Hour',
      'Full pattern history',
      'Quizzes & plan matching',
    ],
    'Start Plus',
  ],
  [
    'The Threshold',
    '$14',
    ' once per couple',
    ['Move-in window', 'Expectation map', '6 months of check-ins'],
    'Add Threshold',
  ],
]
export default function Landing({ theme, toggleTheme, openAuth }) {
  return (
    <>
      <header>
        <div className="nav">
          <a href="#top" className="logo">
            <img className="mk" src={mark} alt="" />
            moodlens
          </a>
          <nav className="nl">
            <a href="#circles">Circles</a>
            <a href="#how">How it works</a>
            <a href="#trust">Trust</a>
            <a href="#pricing">Pricing</a>
          </nav>
          <div className="row" style={{ gap: 8, flexWrap: 'nowrap' }}>
            <button className="chip" onClick={toggleTheme}>
              {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
            </button>
            <button className="chip" onClick={() => openAuth('l')}>
              Log in
            </button>
            <button className="btn" onClick={() => openAuth('s')}>
              Get started
            </button>
          </div>
        </div>
      </header>
      <main id="top">
        <div className="mesh" />
        <section className="hero">
          <div className="w hg">
            <div>
              <span className="k">For families · friends · couples across time zones</span>
              <h1>
                Stay close, <em>however far.</em>
              </h1>
              <p className="sub">
                A mutual daily check-in for the people you miss. Only want your family? Start with
                one circle. Add the rest whenever you're ready.
              </p>
              <div className="row">
                <button className="btn g" onClick={() => openAuth('s')}>
                  Create your circles →
                </button>
                <button className="btn o" onClick={() => openAuth('l')}>
                  Try the demo
                </button>
              </div>
              <div className="proof">
                <div>
                  <b>3</b>
                  <span>Circles to choose from</span>
                </div>
                <div>
                  <b>1+</b>
                  <span>Use only what you need</span>
                </div>
                <div>
                  <b>100%</b>
                  <span>Mutual visibility</span>
                </div>
              </div>
            </div>
            <img className="hero-img" src={logo} alt="MoodLens logo" />
          </div>
        </section>
        <section id="circles">
          <div className="w">
            <span className="k">Three circles</span>
            <h2>
              Pick the circles <em>you actually need.</em>
            </h2>
            <p className="sub">
              Each circle has its own rhythm and its own rules for who can join. Use one, two or all
              three.
            </p>
            <div className="three">
              {Object.entries(CIRCLES).map(([id, c]) => (
                <div className="card" key={id}>
                  <div className="ic">{c.emoji}</div>
                  <span className="k" style={{ marginBottom: 6 }}>
                    {c.tag}
                  </span>
                  <h3>{c.name} circle</h3>
                  <p className="d">
                    {c.desc} {c.max === 1 ? 'Exactly one person.' : `Up to ${c.max} people.`}
                  </p>
                  <ul
                    style={{
                      listStyle: 'none',
                      display: 'grid',
                      gap: 8,
                      fontSize: '.9rem',
                      color: 'var(--mut)',
                    }}
                  >
                    {c.feats.map((f) => (
                      <li key={f}>✓ {f}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section id="how" style={{ paddingTop: 20 }}>
          <div className="w">
            <span className="k">How people join your circle</span>
            <h2>
              Four steps. <em>Nobody is added without saying yes.</em>
            </h2>
            <div className="flow">
              {FLOW.map(([n, t, d]) => (
                <div className="card" key={n}>
                  <b>{n}</b>
                  <h3 style={{ font: '400 1.4rem var(--fd)', margin: '4px 0' }}>{t}</h3>
                  <p className="d" style={{ margin: 0 }}>
                    {d}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section id="trust" style={{ paddingTop: 0 }}>
          <div className="w">
            <div className="tr">
              <span className="k" style={{ color: 'var(--c)' }}>
                Trust by design
              </span>
              <h2 style={{ color: 'var(--bg)' }}>
                The one rule that <em>never bends.</em>
              </h2>
              <div className="three">
                <div>
                  <h3>Mutual, always</h3>
                  <p>No one watches without being watched back.</p>
                </div>
                <div>
                  <h3>Stays in the circle</h3>
                  <p>Never sold, never used outside the circle it was shared in.</p>
                </div>
                <div>
                  <h3>Pause anytime</h3>
                  <p>Step back quietly without alarming anyone.</p>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section id="pricing" style={{ paddingTop: 20 }}>
          <div className="w">
            <span className="k">Pricing</span>
            <h2>
              Free to start. <em>Built to grow.</em>
            </h2>
            <div className="three">
              {PLANS.map(([n, p, u, l, b], i) => (
                <div key={n} className={'card pr' + (i === 1 ? ' hot' : '')}>
                  <b>
                    {n}
                    {i === 1 && <span className="t">Popular</span>}
                  </b>
                  <div className="n">
                    {p}
                    <small style={{ font: '500 .85rem var(--fs)', color: 'var(--mut)' }}>{u}</small>
                  </div>
                  <ul>
                    {l.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                  <button className={'btn ' + (i === 1 ? 'g' : 'o')} onClick={() => openAuth('s')}>
                    {b}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
        <div className="cta w">
          <h2>
            Don't find out <em>too late.</em>
          </h2>
          <p className="sub" style={{ margin: '0 auto 28px' }}>
            Start with the one person you miss most.
          </p>
          <button className="btn g" onClick={() => openAuth('s')}>
            Start tending your circles →
          </button>
        </div>
      </main>
      <footer>
        <div className="w fr">
          <span className="lg" style={{ fontSize: '1.2rem' }}>
            <img className="mk" src={mark} alt="" />
            Stay close, however far.
          </span>
          <span>Designed &amp; built by Chahat · © 2026</span>
        </div>
      </footer>
    </>
  )
}
