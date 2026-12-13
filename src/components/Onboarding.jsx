import { useState } from 'react'
import { CIRCLES, code, toast } from '../lib/store.js'
import { AddPerson, MemberRow, useNow } from './People.jsx'

export default function Onboarding({ user, d, setD }) {
  const [step, setStep] = useState(0),
    [pick, setPick] = useState([]),
    now = useNow(),
    ids = Object.keys(d.circles)
  const toggle = (id) => setPick((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
  const go = () => {
    setD((p) => {
      const c = { ...p.circles }
      pick.forEach((id) => {
        c[id] = c[id] || { code: code(), members: [] }
      })
      return { ...p, circles: c }
    })
    setStep(1)
  }
  const add = (id, m) => {
    setD((p) => ({
      ...p,
      circles: { ...p.circles, [id]: { ...p.circles[id], members: [...p.circles[id].members, m] } },
    }))
    toast(m.name + ' invited to your ' + CIRCLES[id].name + ' circle')
  }
  const del = (id, mid) =>
    setD((p) => ({
      ...p,
      circles: {
        ...p.circles,
        [id]: { ...p.circles[id], members: p.circles[id].members.filter((x) => x.id !== mid) },
      },
    }))
  const acc = (id, mid) =>
    setD((p) => ({
      ...p,
      circles: {
        ...p.circles,
        [id]: {
          ...p.circles[id],
          members: p.circles[id].members.map((x) =>
            x.id === mid ? { ...x, status: 'connected' } : x
          ),
        },
      },
    }))
  return (
    <div className="ob">
      <div className="steps">
        {[0, 1].map((i) => (
          <i key={i} className={i <= step ? 'on' : ''} />
        ))}
      </div>
      {step === 0 ? (
        <>
          <span className="k">Step 1 of 2</span>
          <h2>
            Welcome, {user.name.split(' ')[0]}. <em>Which circles do you need?</em>
          </h2>
          <p className="sub" style={{ marginBottom: 26 }}>
            Choose only what fits your life. Just family? Pick Family and stop there. You can add
            other circles later.
          </p>
          <div className="cg">
            {Object.entries(CIRCLES).map(([id, c]) => {
              const on = pick.includes(id)
              return (
                <button
                  key={id}
                  className={'card cp' + (on ? ' on' : '')}
                  onClick={() => toggle(id)}
                  aria-pressed={on}
                >
                  <span className="ck">{on ? '✓' : ''}</span>
                  <span className="em">{c.emoji}</span>
                  <span className="k" style={{ marginBottom: 4 }}>
                    {c.tag}
                  </span>
                  <h3>{c.name}</h3>
                  <p className="d" style={{ margin: 0 }}>
                    {c.desc}
                  </p>
                  <ul>
                    {c.feats.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </button>
              )
            })}
          </div>
          {pick.length > 1 && (
            <p className="d" style={{ marginTop: 16 }}>
              The Free plan includes one circle. This prototype unlocks all of them so you can
              explore.
            </p>
          )}
          <button className="btn g" style={{ marginTop: 24 }} disabled={!pick.length} onClick={go}>
            {pick.length
              ? `Continue with ${pick.length} circle${pick.length > 1 ? 's' : ''} →`
              : 'Select at least one circle'}
          </button>
        </>
      ) : (
        <>
          <span className="k">Step 2 of 2</span>
          <h2>
            Now add <em>your people.</em>
          </h2>
          <p className="sub" style={{ marginBottom: 26 }}>
            Each person gets a private invite. Nothing is shared until they accept, and every circle
            is mutual.
          </p>
          {ids.map((id) => {
            const c = CIRCLES[id],
              ms = d.circles[id].members
            return (
              <div className="card" key={id} style={{ marginBottom: 18 }}>
                <h3>
                  {c.emoji} {c.name} circle
                </h3>
                {ms.map((m) => (
                  <MemberRow
                    key={m.id}
                    m={m}
                    now={now}
                    onRemove={() => del(id, m.id)}
                    onAccept={() => acc(id, m.id)}
                  />
                ))}
                <AddPerson cid={id} members={ms} onAdd={(m) => add(id, m)} />
              </div>
            )
          })}
          <div className="row">
            <button className="btn g" onClick={() => setD((p) => ({ ...p, onboarded: true }))}>
              Enter MoodLens →
            </button>
            <button className="btn o" onClick={() => setStep(0)}>
              ← Back
            </button>
          </div>
          <p className="d" style={{ marginTop: 14 }}>
            No one to add yet? Skip ahead. You can invite people from your dashboard anytime.
          </p>
        </>
      )}
    </div>
  )
}
