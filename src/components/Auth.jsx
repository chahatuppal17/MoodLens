import { useState, useEffect } from 'react'
import logo from '../assets/logo.jpg'
import { sha, getUsers, setUsers } from '../lib/store.js'
import { serverAuth } from '../lib/net.js'
export default function Auth({ mode: m0, onClose, onDone }) {
  const [mode, setMode] = useState(m0),
    [f, setF] = useState({ name: '', email: '', pw: '' }),
    [show, setShow] = useState(false),
    [err, setErr] = useState('')
  const s = mode === 's',
    set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const v = f.pw,
    str = [
      v.length >= 8,
      /\d/.test(v),
      /[A-Z]/.test(v) && /[a-z]/.test(v),
      /[^A-Za-z0-9]/.test(v),
    ].filter(Boolean).length
  useEffect(() => {
    const h = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', h)
    return () => document.removeEventListener('keydown', h)
  }, [onClose])
  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    const em = f.email.trim().toLowerCase(),
      users = getUsers()
    if (!/^\S+@\S+\.\S+$/.test(em)) return setErr('Enter a valid email address.')
    if (s) {
      if (!f.name.trim()) return setErr('Tell us your name.')
      if (v.length < 8 || !/\d/.test(v)) return setErr('Password needs 8+ characters and a number.')
    } else if (!v) return setErr('Enter your password.')
    try {
      const r = await serverAuth(s ? 'signup' : 'login', {
        name: f.name.trim(),
        email: em,
        password: v,
      })
      return onDone({ ...r.user, token: r.token }, s)
    } catch (x) {
      if (!x.offline) return setErr(x.message)
    }
    if (s) {
      if (v.length < 8 || !/\d/.test(v)) return setErr('Password needs 8+ characters and a number.')
      if (users[em]) return setErr('That email already has an account. Try logging in.')
      users[em] = { name: f.name.trim(), h: await sha(v) }
      setUsers(users)
      onDone({ email: em, name: f.name.trim() }, true)
    } else {
      if (!v) return setErr('Enter your password.')
      const u = users[em]
      if (!u) return setErr('No account with that email. Create one?')
      if (u.h !== (await sha(v))) return setErr('Wrong password. Try again.')
      onDone({ email: em, name: u.name }, false)
    }
  }
  return (
    <div
      className="md on"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
    >
      <div className="au">
        <div className="sd">
          <img src={logo} alt="MoodLens" />
          <p>The porch light for the people you love from far away.</p>
        </div>
        <div className="fm">
          <button className="x" onClick={onClose} aria-label="Close">
            ✕
          </button>
          <div className="tabs" style={{ marginBottom: 18 }}>
            <button
              className={'chip' + (!s ? ' on' : '')}
              onClick={() => {
                setMode('l')
                setErr('')
              }}
            >
              Log in
            </button>
            <button
              className={'chip' + (s ? ' on' : '')}
              onClick={() => {
                setMode('s')
                setErr('')
              }}
            >
              Create account
            </button>
          </div>
          <h3 style={{ font: '400 2rem/1.1 var(--fd)', marginBottom: 6 }}>
            {s ? 'Create your account' : 'Welcome back'}
          </h3>
          <p style={{ color: 'var(--mut)', fontSize: '.9rem', marginBottom: 18 }}>
            {s ? 'Free to start. No card needed.' : 'Pick up where you left off.'}
          </p>
          <form onSubmit={submit} noValidate>
            {s && (
              <label className="f">
                Your name
                <input
                  type="text"
                  autoFocus
                  value={f.name}
                  onChange={set('name')}
                  placeholder="Ananya"
                  autoComplete="name"
                />
              </label>
            )}
            <label className="f">
              Email
              <input
                type="email"
                autoFocus={!s}
                value={f.email}
                onChange={set('email')}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </label>
            <label className="f">
              Password
              <span className="pw">
                <input
                  type={show ? 'text' : 'password'}
                  value={f.pw}
                  onChange={set('pw')}
                  placeholder="8+ characters and a number"
                  autoComplete={s ? 'new-password' : 'current-password'}
                />
                <button type="button" onClick={() => setShow(!show)}>
                  {show ? 'Hide' : 'Show'}
                </button>
              </span>
              {s && (
                <span className="st">
                  {[0, 1, 2, 3].map((i) => (
                    <i key={i} className={i < str ? 'on' : ''} />
                  ))}
                </span>
              )}
            </label>
            <div className="er" role="alert">
              {err}
            </div>
            <button className="btn g" style={{ width: '100%', justifyContent: 'center' }}>
              {s ? 'Create account' : 'Log in'}
            </button>
          </form>
          <div className="or">or</div>
          <button
            className="btn o"
            style={{ width: '100%', justifyContent: 'center' }}
            onClick={() => onDone({ email: 'demo@moodlens.app', name: 'Ananya' }, false)}
          >
            Continue with demo account
          </button>
        </div>
      </div>
    </div>
  )
}
