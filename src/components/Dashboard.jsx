import { useState } from 'react'
import mark from '../assets/mark.jpg'
import {
  CIRCLES,
  ZONES,
  MOODS,
  code,
  toast,
  ago,
  uid,
  dkey,
  clearData,
  getUsers,
  setUsers,
} from '../lib/store.js'
import Plans from './Plans.jsx'
import { updateName, deleteAccount } from '../lib/net.js'
import { AddPerson, MemberRow, Avatar, useNow, link, copy } from './People.jsx'
const QUESTION = "What's one recipe you made this week that reminded you of home?"
const RULES = [
  [/don'?t ask,?\s*/gi, 'I might need a little space, but '],
  [/i'?m fine/gi, "honestly this week's been heavier than usual"],
  [/just busy/gi, 'stretched thin'],
  [/stop calling/gi, 'could we plan calls for later'],
  [/i can'?t talk/gi, "I'd love to talk, just not right now"],
  [/whatever,?/gi, 'Honestly,'],
  [/you never/gi, "I've been feeling like you rarely"],
  [/leave me alone/gi, 'I need some quiet time'],
]
function ToneBridge() {
  const [t, setT] = useState("Don't ask, I'm fine, just busy with exams."),
    [o, setO] = useState('')
  const soften = () => {
    let s = t.trim()
    if (!s) return toast('Type something first')
    let h = 0
    RULES.forEach(([r, x]) => {
      if (r.test(s)) {
        h++
        s = s.replace(r, x)
      }
    })
    s = s.replace(/\.$/, '')
    setO(
      s[0].toUpperCase() +
        s.slice(1) +
        (h
          ? ', nothing urgent, just wanted you to actually know 💛'
          : '. I wanted to say it kindly, because you matter to me 💛')
    )
  }
  return (
    <div className="card s3">
      <div className="ic">✨</div>
      <h3>Tone Bridge</h3>
      <p className="d">
        Soften the message you keep deleting. You always edit it, and it's never sent without you.
      </p>
      <textarea value={t} onChange={(e) => setT(e.target.value)} />
      <div className="row" style={{ margin: '12px 0' }}>
        <button className="btn g" onClick={soften}>
          Soften it
        </button>
        <button className="btn o" onClick={() => o && copy(o, 'Copied')}>
          Copy
        </button>
      </div>
      <div
        className="out"
        contentEditable
        suppressContentEditableWarning
        onBlur={(e) => setO(e.currentTarget.textContent)}
      >
        {o || 'Press "Soften it".'}
      </div>
    </div>
  )
}
const hr = (z, d) =>
  +new Intl.DateTimeFormat('en-US', { timeZone: z, hour: 'numeric', hour12: false }).format(d) % 24
function Golden() {
  const [a, setA] = useState('Asia/Kolkata'),
    [b, setB] = useState('America/Los_Angeles'),
    base = new Date()
  base.setUTCMinutes(0, 0, 0)
  const cells = [...Array(24)].map((_, i) => {
      const d = new Date(base)
      d.setUTCHours(i)
      const x = hr(a, d),
        y = hr(b, d),
        p = x >= 8 && x < 22,
        q = y >= 8 && y < 22
      return { x, y, k: p && q ? 'g' : p || q ? 'a' : '' }
    }),
    best = cells.filter((c) => c.k === 'g'),
    nm = (z) => ZONES.find((c) => c[0] === z)[1],
    pad = (v) => String(v).padStart(2, '0') + ':00'
  return (
    <div className="card s3">
      <div className="ic">🕒</div>
      <h3>Golden Hour Finder</h3>
      <p className="d">Hours when you're both awake (8am to 10pm) are green.</p>
      <div className="row">
        <select value={a} onChange={(e) => setA(e.target.value)}>
          {ZONES.map(([z, n]) => (
            <option key={z} value={z}>
              {n}
            </option>
          ))}
        </select>
        <select value={b} onChange={(e) => setB(e.target.value)}>
          {ZONES.map(([z, n]) => (
            <option key={z} value={z}>
              {n}
            </option>
          ))}
        </select>
      </div>
      <div className="hrs">
        {cells.map((c, i) => (
          <i key={i} className={c.k} />
        ))}
      </div>
      <p style={{ fontWeight: 700, fontSize: '.92rem' }}>
        {best.length
          ? `${best.length} shared hours. Try ${pad(best[0].x)} in ${nm(a)} / ${pad(best[0].y)} in ${nm(b)}.`
          : 'No shared waking hours. Try a voice pulse instead 🎙️'}
      </p>
    </div>
  )
}
function Feature({ cid, d, upd }) {
  if (cid === 'family')
    return (
      <div className="card s6">
        <span className="k">Today's family question</span>
        <h3>{QUESTION}</h3>
        <textarea
          value={d.answers.family || ''}
          onChange={(e) =>
            upd((p) => {
              p.answers.family = e.target.value
              return p
            })
          }
          placeholder="Share it with the family…"
        />
        <button
          className="btn g"
          style={{ marginTop: 12 }}
          onClick={() => toast('Answer shared with your family circle')}
        >
          Share answer
        </button>
      </div>
    )
  if (cid === 'friends')
    return (
      <div className="card s6">
        <span className="k">Your social battery</span>
        <h3>Let the squad know how you're doing.</h3>
        <div className="tabs" style={{ margin: '14px 0' }}>
          {[
            [95, '⚡ 95% Hyped'],
            [50, '🔋 50% Cruising'],
            [15, '🪫 15% Drained'],
            [40, '☕ Needs coffee'],
          ].map(([v, l]) => (
            <button
              key={l}
              className={'chip' + (d.battery === v ? ' on' : '')}
              onClick={() => {
                upd((p) => {
                  p.battery = v
                  return p
                })
                toast('Squad sees: ' + l)
              }}
            >
              {l}
            </button>
          ))}
        </div>
        <div className="bar">
          <i style={{ width: d.battery + '%' }} />
        </div>
      </div>
    )
  const days = d.moveIn ? Math.max(0, Math.ceil((new Date(d.moveIn) - Date.now()) / 864e5)) : null
  return (
    <div className="card s6">
      <span className="k">Closing the distance</span>
      <h3>
        {days === null
          ? 'When do you move in together?'
          : `${days} days until you're under one roof 🏡`}
      </h3>
      <label className="f" style={{ maxWidth: 280, marginTop: 12 }}>
        Move-in date
        <input
          type="date"
          value={d.moveIn}
          onChange={(e) =>
            upd((p) => {
              p.moveIn = e.target.value
              return p
            })
          }
        />
      </label>
    </div>
  )
}
function CircleView({ cid, d, upd, now }) {
  const c = CIRCLES[cid],
    circ = d.circles[cid],
    ms = circ.members,
    ok = ms.filter((m) => m.status === 'connected').length
  const edit = (fn) =>
    upd((p) => {
      fn(p.circles[cid])
      return p
    })
  return (
    <>
      <span className="k">{c.tag}</span>
      <h2 style={{ marginBottom: 6 }}>
        {c.emoji} {c.name} circle
      </h2>
      <p className="sub" style={{ marginBottom: 24 }}>
        {c.desc} Everyone in this circle sees everyone, always mutual.
      </p>
      <div className="bento" style={{ marginTop: 0 }}>
        <div className="card s4">
          <h3>
            People ({ms.length}/{c.max})
          </h3>
          {ms.length ? (
            ms.map((m) => (
              <MemberRow
                key={m.id}
                m={m}
                now={now}
                onRemove={() => {
                  edit((x) => {
                    x.members = x.members.filter((y) => y.id !== m.id)
                  })
                  toast(m.name + ' removed')
                }}
                onAccept={() => {
                  edit((x) => {
                    x.members = x.members.map((y) =>
                      y.id === m.id ? { ...y, status: 'connected' } : y
                    )
                  })
                  toast(m.name + ' joined your circle 🎉')
                }}
              />
            ))
          ) : (
            <p className="d">No one here yet. Add your first person below.</p>
          )}
          <AddPerson
            cid={cid}
            members={ms}
            onAdd={(m) => {
              edit((x) => {
                x.members.push(m)
              })
              toast(m.name + ' invited')
            }}
          />
        </div>
        <div className="card s2">
          <h3>Invite by link</h3>
          <p className="d">Anyone with this code can ask to join. You approve each request.</p>
          <div
            className="cd2"
            style={{ display: 'block', textAlign: 'center', fontSize: '1.3rem', padding: 14 }}
          >
            {circ.code}
          </div>
          <button
            className="btn o"
            style={{ marginTop: 12, width: '100%', justifyContent: 'center' }}
            onClick={() => copy(link(circ.code), 'Invite link copied')}
          >
            Copy invite link
          </button>
          <p className="d" style={{ marginTop: 14, marginBottom: 0 }}>
            {ok} connected · {ms.length - ok} pending
          </p>
        </div>
        <Feature cid={cid} d={d} upd={upd} />
      </div>
    </>
  )
}
function Overview({ user, d, upd, go, now }) {
  const ids = Object.keys(d.circles),
    [mood, setMood] = useState(3),
    [note, setNote] = useState(''),
    [to, setTo] = useState(ids),
    hh = new Date().getHours()
  const people = ids.reduce(
      (s, i) => s + d.circles[i].members.filter((m) => m.status === 'connected').length,
      0
    ),
    wk = d.pulses.filter((p) => Date.now() - p.t < 7 * 864e5),
    avg = wk.length ? wk.reduce((s, p) => s + p.m, 0) / wk.length : 0
  const warmth = wk.length ? Math.min(100, Math.round(avg * 14 + people * 3 + 10)) : 0,
    left = Object.keys(CIRCLES).filter((i) => !d.circles[i])
  const send = () => {
    if (!to.length) return toast('Choose at least one circle')
    upd((p) => {
      p.pulses.push({ id: uid(), t: Date.now(), m: mood, n: note.trim(), to })
      return p
    })
    setNote('')
    toast('Pulse sent to ' + to.map((i) => CIRCLES[i].name).join(' & ') + ' 💛')
  }
  return (
    <>
      <span className="k">
        {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
      </span>
      <h2>
        {hh < 12 ? 'Good morning' : hh < 18 ? 'Good afternoon' : 'Good evening'},{' '}
        <em>{user.name.split(' ')[0]}</em>
      </h2>
      <div className="ag">
        <div className="card stt">
          <b>{warmth}</b>
          <span>WARMTH SCORE</span>
        </div>
        <div className="card stt">
          <b>{ids.length}</b>
          <span>ACTIVE CIRCLES</span>
        </div>
        <div className="card stt">
          <b>{people}</b>
          <span>PEOPLE CONNECTED</span>
        </div>
      </div>
      <div className="bento" style={{ marginTop: 0 }}>
        <div className="card s3">
          <h3>How are you, really?</h3>
          <div className="mood">
            {MOODS.map((e, i) => (
              <button
                key={e}
                className={mood === i + 1 ? 'on' : ''}
                onClick={() => setMood(i + 1)}
                aria-label={'Mood ' + (i + 1)}
              >
                {e}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={80}
            placeholder="Add a short note (optional)"
            style={{ marginBottom: 14 }}
          />
          <p className="d" style={{ marginBottom: 8 }}>
            Send to
          </p>
          <div className="tabs">
            {ids.map((i) => (
              <button
                key={i}
                className={'chip' + (to.includes(i) ? ' on' : '')}
                onClick={() => setTo((t) => (t.includes(i) ? t.filter((x) => x !== i) : [...t, i]))}
              >
                {CIRCLES[i].emoji} {CIRCLES[i].name}
              </button>
            ))}
          </div>
          <button className="btn g" onClick={send} disabled={d.set.pause}>
            {d.set.pause ? 'Sharing is paused' : "Send today's pulse"}
          </button>
        </div>
        <div className="card s3">
          <h3>Recent pulses</h3>
          {d.pulses.length ? (
            [...d.pulses]
              .reverse()
              .slice(0, 5)
              .map((p) => (
                <div className="li2" key={p.id}>
                  <span style={{ fontSize: '1.6rem' }}>{MOODS[p.m - 1]}</span>
                  <span style={{ flex: 1 }}>
                    <b>{p.n || 'Checked in'}</b>
                    <small>
                      {ago(p.t)} ·{' '}
                      {p.to
                        .map((i) => CIRCLES[i]?.name)
                        .filter(Boolean)
                        .join(', ')}
                    </small>
                  </span>
                </div>
              ))
          ) : (
            <p className="d">No pulses yet. Send your first one.</p>
          )}
        </div>
      </div>
      {(() => {
        const t = dkey(new Date()),
          up = (d.plans || [])
            .filter((p) => p.date >= t)
            .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
            .slice(0, 3)
        return (
          <div className="card" style={{ marginTop: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0 }}>Coming up</h3>
              <button className="chip" onClick={() => go('plans')}>
                Open calendar →
              </button>
            </div>
            {up.length ? (
              up.map((p) => (
                <div className="li2" key={p.id}>
                  <span style={{ fontSize: '1.5rem' }}>{p.emoji}</span>
                  <span style={{ flex: 1 }}>
                    <b>{p.title}</b>
                    <small>
                      {new Date(p.date + 'T00:00').toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                      })}{' '}
                      · {p.time} · {CIRCLES[p.cid]?.name}
                    </small>
                  </span>
                  <span className={'sx ' + (p.status === 'confirmed' ? 'ok' : 'pd')}>
                    {p.status === 'confirmed' ? 'Confirmed' : 'Proposed'}
                  </span>
                </div>
              ))
            ) : (
              <p className="d" style={{ marginTop: 10 }}>
                Nothing planned yet. Pick an idea and put it on the calendar.
              </p>
            )}
          </div>
        )
      })()}
      <h3 style={{ font: '400 1.8rem var(--fd)', margin: '34px 0 14px' }}>Your circles</h3>
      <div className="cg">
        {ids.map((i) => {
          const c = CIRCLES[i],
            ms = d.circles[i].members
          return (
            <button key={i} className="card cp" onClick={() => go(i)}>
              <span className="em">{c.emoji}</span>
              <b>{c.name}</b>
              <p className="d" style={{ margin: '4px 0 12px' }}>
                {ms.length}/{c.max} people · {ms.filter((m) => m.status === 'connected').length}{' '}
                connected
              </p>
              <span className="stk">
                {ms.slice(0, 5).map((m) => (
                  <Avatar key={m.id} name={m.name} small />
                ))}
              </span>
              {!ms.length && <span className="d">Add your first person →</span>}
            </button>
          )
        })}
        {left.map((i) => (
          <button
            key={i}
            className="card cp"
            style={{ borderStyle: 'dashed', background: 'transparent', boxShadow: 'none' }}
            onClick={() => {
              upd((p) => {
                p.circles[i] = { code: code(), members: [] }
                return p
              })
              go(i)
              toast(CIRCLES[i].name + ' circle created')
            }}
          >
            <span className="em">{CIRCLES[i].emoji}</span>
            <b>+ Add {CIRCLES[i].name} circle</b>
            <p className="d" style={{ margin: '4px 0 0' }}>
              {CIRCLES[i].desc}
            </p>
          </button>
        ))}
      </div>
    </>
  )
}
function Settings({ user, setUser, d, upd, theme, toggleTheme }) {
  const [n, setN] = useState(user.name),
    [sure, setSure] = useState(false)
  const Tg = ({ k, l, s }) => (
    <div className="sw2">
      <span>
        <b>{l}</b>
        <small style={{ display: 'block', color: 'var(--mut)' }}>{s}</small>
      </span>
      <button
        className={'tg' + (d.set[k] ? ' on' : '')}
        onClick={() =>
          upd((p) => {
            p.set[k] = !p.set[k]
            return p
          })
        }
        aria-label={l}
        aria-pressed={!!d.set[k]}
      />
    </div>
  )
  const save = () => {
    if (!n.trim()) return toast('Name cannot be empty')
    if (user.token) updateName(user.token, n.trim()).catch(() => {})
    const u = getUsers()
    if (u[user.email]) {
      u[user.email].name = n.trim()
      setUsers(u)
    }
    setUser({ ...user, name: n.trim() })
    toast('Name updated')
  }
  const del = async () => {
    if (!sure) {
      setSure(true)
      return setTimeout(() => setSure(false), 4000)
    }
    if (user.token)
      try {
        await deleteAccount(user.token)
      } catch {}
    const u = getUsers()
    delete u[user.email]
    setUsers(u)
    clearData(user.email)
    setUser(null)
  }
  return (
    <>
      <h2>Settings</h2>
      <div className="card" style={{ maxWidth: 640, marginTop: 22 }}>
        <label className="f">
          Display name
          <input type="text" value={n} onChange={(e) => setN(e.target.value)} maxLength={30} />
        </label>
        <button className="btn g" onClick={save}>
          Save name
        </button>
        <div style={{ marginTop: 20 }}>
          <Tg k="pause" l="Pause sharing" s="Step back quietly, no alarm is sent." />
          <Tg k="remind" l="Daily reminder" s="A gentle nudge to send your pulse." />
          <div className="sw2">
            <b>Theme</b>
            <button className="chip" onClick={toggleTheme}>
              {theme === 'light' ? '🌙 Dark' : '☀️ Light'}
            </button>
          </div>
          <div className="sw2">
            <span>
              <b>Delete account</b>
              <small style={{ display: 'block', color: 'var(--mut)' }}>
                Removes your data from this browser.
              </small>
            </span>
            <button className="chip" style={{ color: '#E11D48' }} onClick={del}>
              {sure ? 'Click again to confirm' : 'Delete'}
            </button>
          </div>
        </div>
      </div>
    </>
  )
}
export default function Dashboard({ user, d, setD, setUser, theme, toggleTheme }) {
  const [view, setView] = useState('overview'),
    now = useNow(),
    ids = Object.keys(d.circles),
    upd = (fn) => setD((p) => fn(structuredClone(p)))
  const V =
    ids.includes(view) || ['overview', 'plans', 'tools', 'settings'].includes(view)
      ? view
      : 'overview'
  const N = ({ id, l }) => (
    <button className={'nv' + (V === id ? ' on' : '')} onClick={() => setView(id)}>
      {l}
    </button>
  )
  return (
    <div className="dash">
      <aside className="sb">
        <a
          href="#"
          className="lg"
          style={{ padding: '4px 10px 14px' }}
          onClick={(e) => {
            e.preventDefault()
            setView('overview')
          }}
        >
          <img className="mk" src={mark} alt="" />
          moodlens
        </a>
        <N id="overview" l="🏠 Overview" />
        <h6>Circles</h6>
        {ids.map((i) => (
          <N key={i} id={i} l={`${CIRCLES[i].emoji} ${CIRCLES[i].name}`} />
        ))}
        <h6>More</h6>
        <N id="plans" l="📅 Plans" />
        <N id="tools" l="✨ Tools" />
        <N id="settings" l="⚙️ Settings" />
        <div style={{ marginTop: 'auto', paddingTop: 16 }}>
          <button
            className="nv"
            onClick={() => {
              setUser(null)
              toast('Logged out. See you soon 💛')
            }}
          >
            ↩ Log out
          </button>
        </div>
      </aside>
      <main className="mn">
        {V === 'overview' && <Overview user={user} d={d} upd={upd} go={setView} now={now} />}
        {ids.includes(V) && <CircleView cid={V} d={d} upd={upd} now={now} />}
        {V === 'plans' && <Plans d={d} upd={upd} />}
        {V === 'tools' && (
          <>
            <h2>Tools</h2>
            <p className="sub" style={{ marginBottom: 22 }}>
              Small helpers for staying close across distance.
            </p>
            <div className="bento" style={{ marginTop: 0 }}>
              <ToneBridge />
              <Golden />
            </div>
          </>
        )}
        {V === 'settings' && (
          <Settings
            user={user}
            setUser={setUser}
            d={d}
            upd={upd}
            theme={theme}
            toggleTheme={toggleTheme}
          />
        )}
      </main>
    </div>
  )
}
