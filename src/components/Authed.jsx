import { useData } from '../lib/store.js'
import Onboarding from './Onboarding.jsx'
import Dashboard from './Dashboard.jsx'

export default function Authed({ user, setUser, theme, toggleTheme }) {
  const [d, setD, ready] = useData(user, () => setUser(null))
  if (!ready)
    return (
      <div className="ob">
        <p className="sub">Loading your circles…</p>
      </div>
    )
  return d.onboarded ? (
    <Dashboard
      user={user}
      d={d}
      setD={setD}
      setUser={setUser}
      theme={theme}
      toggleTheme={toggleTheme}
    />
  ) : (
    <Onboarding user={user} d={d} setD={setD} />
  )
}
