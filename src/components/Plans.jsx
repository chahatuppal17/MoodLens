import { useState } from 'react'
import { CIRCLES, defaultIdeas, uid, toast, dkey } from '../lib/store.js'
const fmt = (k) =>
  new Date(k + 'T00:00').toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  })
const order = (a, b) => (a.date + a.time).localeCompare(b.date + b.time)
const MINS = [15, 25, 30, 45, 60, 90, 120, 180]
function PlanForm({ ids, preset, onSave, onCancel, cta = 'Propose plan' }) {
  const [f, setF] = useState({
      title: '',
      emoji: '✨',
      cid: ids[0],
      date: dkey(new Date()),
      time: '19:00',
      mode: 'Virtual',
      mins: 45,
      ...preset,
    }),
    [err, setErr] = useState(''),
    set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = (e) => {
    e.preventDefault()
    if (!f.title.trim()) return setErr('Give the plan a name.')
    if (!f.date) return setErr('Pick a date.')
    onSave({ ...f, title: f.title.trim(), mins: +f.mins })
  }
  return (
    <form onSubmit={submit} noValidate>
      <div className="fg">
        <label className="f">
          Plan
          <input
            type="text"
            value={f.title}
            onChange={set('title')}
            placeholder="Cook pasta on video call"
          />
        </label>
        <label className="f">
          Circle
          <select value={f.cid} onChange={set('cid')}>
            {ids.map((i) => (
              <option key={i} value={i}>
                {CIRCLES[i].emoji} {CIRCLES[i].name}
              </option>
            ))}
          </select>
        </label>
        <label className="f">
          Date
          <input type="date" value={f.date} onChange={set('date')} />
        </label>
        <label className="f">
          Time
          <input type="time" value={f.time} onChange={set('time')} />
        </label>
        <label className="f">
          Where
          <select value={f.mode} onChange={set('mode')}>
            <option>Virtual</option>
            <option>In person</option>
          </select>
        </label>
        <label className="f">
          Length
          <select value={f.mins} onChange={set('mins')}>
            {MINS.map((m) => (
              <option key={m} value={m}>
                {m} min
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="er">{err}</div>
      <div className="row">
        <button className="btn g">{cta}</button>
        {onCancel && (
          <button type="button" className="btn o" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}
function PlanRow({ p, onConfirm, onDelete }) {
  const c = CIRCLES[p.cid]
  return (
    <div className="li2">
      <span style={{ fontSize: '1.5rem' }}>{p.emoji}</span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <b>{p.title}</b>
        <small>
          <span className="cdot" style={{ background: c?.color }} />
          {c?.name} · {fmt(p.date)} · {p.time} · {p.mode} · {p.mins}m
        </small>
      </span>
      <span className="row" style={{ gap: 6, flexWrap: 'nowrap' }}>
        <span className={'sx ' + (p.status === 'confirmed' ? 'ok' : 'pd')}>
          {p.status === 'confirmed' ? 'Confirmed' : 'Proposed'}
        </span>
        {p.status !== 'confirmed' && (
          <button className="chip" title="Demo: everyone said yes" onClick={onConfirm}>
            Everyone agreed
          </button>
        )}
        <button className="chip" onClick={onDelete} aria-label={'Delete ' + p.title}>
          ✕
        </button>
      </span>
    </div>
  )
}
function exportIcs(plans) {
  const ok = plans.filter((p) => p.status === 'confirmed')
  if (!ok.length) return toast('Confirm a plan first')
  const f = (d) =>
    d.getFullYear() +
    String(d.getMonth() + 1).padStart(2, '0') +
    String(d.getDate()).padStart(2, '0') +
    'T' +
    String(d.getHours()).padStart(2, '0') +
    String(d.getMinutes()).padStart(2, '0') +
    '00'
  const ev = ok
    .map((p) => {
      const s = new Date(p.date + 'T' + p.time),
        e = new Date(+s + p.mins * 6e4)
      return `BEGIN:VEVENT\nUID:${p.id}@moodlens\nSUMMARY:${p.emoji} ${p.title} (MoodLens)\nDTSTART:${f(s)}\nDTEND:${f(e)}\nEND:VEVENT`
    })
    .join('\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob([`BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//MoodLens//EN\n${ev}\nEND:VCALENDAR`], {
      type: 'text/calendar',
    })
  )
  a.download = 'moodlens-plans.ics'
  a.click()
  toast('Calendar file downloaded')
}
function AddIdea({ ids, onAdd }) {
  const [f, setF] = useState({ emoji: '✨', title: '', cid: ids[0], mins: 45, mode: 'Virtual' }),
    [err, setErr] = useState(''),
    set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = (e) => {
    e.preventDefault()
    if (!f.title.trim()) return setErr('Name your idea.')
    setErr('')
    onAdd({ id: uid(), ...f, emoji: f.emoji.trim() || '✨', title: f.title.trim(), mins: +f.mins })
    setF({ ...f, title: '' })
  }
  return (
    <form onSubmit={submit} noValidate>
      <div className="fg">
        <label className="f">
          Emoji
          <input type="text" maxLength={2} value={f.emoji} onChange={set('emoji')} />
        </label>
        <label className="f">
          Idea
          <input
            type="text"
            value={f.title}
            onChange={set('title')}
            placeholder="Midnight dumpling run"
          />
        </label>
        <label className="f">
          For which circle
          <select value={f.cid} onChange={set('cid')}>
            {ids.map((i) => (
              <option key={i} value={i}>
                {CIRCLES[i].emoji} {CIRCLES[i].name}
              </option>
            ))}
          </select>
        </label>
        <label className="f">
          Where
          <select value={f.mode} onChange={set('mode')}>
            <option>Virtual</option>
            <option>In person</option>
          </select>
        </label>
        <label className="f">
          Length
          <select value={f.mins} onChange={set('mins')}>
            {MINS.map((m) => (
              <option key={m} value={m}>
                {m} min
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="er">{err}</div>
      <button className="btn g">Add to my ideas</button>
    </form>
  )
}
export default function Plans({ d, upd }) {
  const ids = Object.keys(d.circles),
    ideas = d.ideas || defaultIdeas(),
    plans = d.plans || [],
    today = dkey(new Date())
  const [tab, setTab] = useState('cal'),
    [cur, setCur] = useState(() => {
      const n = new Date()
      return new Date(n.getFullYear(), n.getMonth(), 1)
    }),
    [sel, setSel] = useState(today),
    [adding, setAdding] = useState(false),
    [sched, setSched] = useState(null),
    [fc, setFc] = useState('all')
  const ens = (p) => {
    p.ideas = p.ideas || defaultIdeas()
    p.plans = p.plans || []
    return p
  }
  const addPlan = (pl) => {
    upd((p) => {
      ens(p).plans.push({ id: uid(), status: 'proposed', ...pl })
      return p
    })
    toast('Plan proposed: ' + pl.title)
    setSel(pl.date)
    {
      const pd = new Date(pl.date + 'T00:00')
      setCur(new Date(pd.getFullYear(), pd.getMonth(), 1))
    }
    setAdding(false)
    setSched(null)
    setTab('cal')
  }
  const confirm = (id) => {
    upd((p) => {
      ens(p).plans = p.plans.map((x) => (x.id === id ? { ...x, status: 'confirmed' } : x))
      return p
    })
    toast("Everyone agreed. It's on the calendar 🎉")
  }
  const del = (id) => {
    upd((p) => {
      ens(p).plans = p.plans.filter((x) => x.id !== id)
      return p
    })
    toast('Plan removed')
  }
  if (!ids.length)
    return (
      <>
        <h2>Plans</h2>
        <p className="sub">Create a circle first, then plan things to do together.</p>
      </>
    )
  const y = cur.getFullYear(),
    m = cur.getMonth(),
    first = new Date(y, m, 1).getDay(),
    dim = new Date(y, m + 1, 0).getDate(),
    mm = String(m + 1).padStart(2, '0')
  const cells = [...Array(first).fill(null), ...Array.from({ length: dim }, (_, i) => i + 1)],
    on = (k) => plans.filter((p) => p.date === k).sort(order)
  const upcoming = [...plans]
      .filter((p) => p.date >= today)
      .sort(order)
      .slice(0, 8),
    dayPlans = on(sel),
    shown = ideas.filter((i) => ids.includes(i.cid) && (fc === 'all' || i.cid === fc))
  return (
    <>
      <span className="k">Plan it together</span>
      <h2>
        Plans &amp; <em>date ideas</em>
      </h2>
      <p className="sub" style={{ marginBottom: 20 }}>
        Keep your own list of ideas for family, friends and partner, then put the ones you agree on
        on the calendar.
      </p>
      <div className="tabs">
        <button className={'chip' + (tab === 'cal' ? ' on' : '')} onClick={() => setTab('cal')}>
          📅 Calendar
        </button>
        <button className={'chip' + (tab === 'ideas' ? ' on' : '')} onClick={() => setTab('ideas')}>
          💡 My ideas ({ideas.filter((i) => ids.includes(i.cid)).length})
        </button>
      </div>
      {tab === 'cal' ? (
        <div className="bento" style={{ marginTop: 0 }}>
          <div className="card s4">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 14,
              }}
            >
              <h3 style={{ margin: 0 }}>
                {cur.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
              </h3>
              <span className="row" style={{ gap: 6 }}>
                <button
                  className="chip"
                  onClick={() => setCur(new Date(y, m - 1, 1))}
                  aria-label="Previous month"
                >
                  ←
                </button>
                <button
                  className="chip"
                  onClick={() => {
                    setCur(new Date(new Date().getFullYear(), new Date().getMonth(), 1))
                    setSel(today)
                  }}
                >
                  Today
                </button>
                <button
                  className="chip"
                  onClick={() => setCur(new Date(y, m + 1, 1))}
                  aria-label="Next month"
                >
                  →
                </button>
              </span>
            </div>
            <div className="cal">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((w, i) => (
                <div key={i} className="wd">
                  {w}
                </div>
              ))}
              {cells.map((n, i) => {
                if (!n) return <div key={i} className="dy e" />
                const k = `${y}-${mm}-${String(n).padStart(2, '0')}`,
                  ps = on(k)
                return (
                  <button
                    key={i}
                    className={'dy' + (k === today ? ' t' : '') + (k === sel ? ' s' : '')}
                    onClick={() => {
                      setSel(k)
                      setAdding(false)
                    }}
                    aria-label={fmt(k) + ', ' + ps.length + ' plans'}
                  >
                    {n}
                    <span className="dots">
                      {ps.slice(0, 3).map((p) => (
                        <span
                          key={p.id}
                          className={'pc2' + (p.status === 'confirmed' ? '' : ' pr')}
                          style={
                            p.status === 'confirmed'
                              ? { background: CIRCLES[p.cid]?.color }
                              : { color: CIRCLES[p.cid]?.color }
                          }
                        >
                          {p.emoji} {p.title}
                        </span>
                      ))}
                      {ps.length > 3 && (
                        <span className="pc2" style={{ background: 'var(--mut)' }}>
                          +{ps.length - 3}
                        </span>
                      )}
                    </span>
                  </button>
                )
              })}
            </div>
            <div
              className="row"
              style={{ marginTop: 16, fontSize: '.78rem', color: 'var(--mut)', fontWeight: 600 }}
            >
              {ids.map((i) => (
                <span key={i}>
                  <span className="cdot" style={{ background: CIRCLES[i].color }} />
                  {CIRCLES[i].name}
                </span>
              ))}
              <span>▢ Dashed = proposed</span>
            </div>
          </div>
          <div className="card s2">
            <h3>{fmt(sel)}</h3>
            {dayPlans.length ? (
              dayPlans.map((p) => (
                <PlanRow
                  key={p.id}
                  p={p}
                  onConfirm={() => confirm(p.id)}
                  onDelete={() => del(p.id)}
                />
              ))
            ) : (
              <p className="d">Nothing planned for this day.</p>
            )}
            {adding ? (
              <PlanForm
                ids={ids}
                preset={{ date: sel }}
                onSave={addPlan}
                onCancel={() => setAdding(false)}
              />
            ) : (
              <button className="btn g" style={{ marginTop: 10 }} onClick={() => setAdding(true)}>
                + Plan something
              </button>
            )}
          </div>
          <div className="card s6">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
                flexWrap: 'wrap',
              }}
            >
              <h3 style={{ margin: 0 }}>Upcoming</h3>
              <button className="btn o" onClick={() => exportIcs(plans)}>
                Export confirmed to calendar (.ics)
              </button>
            </div>
            {upcoming.length ? (
              upcoming.map((p) => (
                <PlanRow
                  key={p.id}
                  p={p}
                  onConfirm={() => confirm(p.id)}
                  onDelete={() => del(p.id)}
                />
              ))
            ) : (
              <p className="d" style={{ marginTop: 10 }}>
                No upcoming plans. Pick one from your ideas.
              </p>
            )}
          </div>
        </div>
      ) : (
        <div>
          <div className="tabs">
            {[
              ['all', 'All circles'],
              ...ids.map((i) => [i, CIRCLES[i].emoji + ' ' + CIRCLES[i].name]),
            ].map(([i, l]) => (
              <button key={i} className={'chip' + (fc === i ? ' on' : '')} onClick={() => setFc(i)}>
                {l}
              </button>
            ))}
          </div>
          {sched && (
            <div className="card" style={{ marginBottom: 18 }}>
              <h3>
                {sched.emoji} Schedule “{sched.title}”
              </h3>
              <PlanForm
                ids={ids}
                preset={{
                  title: sched.title,
                  emoji: sched.emoji,
                  cid: sched.cid,
                  mode: sched.mode,
                  mins: sched.mins,
                }}
                onSave={addPlan}
                onCancel={() => setSched(null)}
                cta="Propose on calendar"
              />
            </div>
          )}
          <div className="cg">
            {shown.map((i) => (
              <div className="card ic2" key={i.id}>
                <span className="em">{i.emoji}</span>
                <h4>{i.title}</h4>
                <small>
                  <span className="cdot" style={{ background: CIRCLES[i.cid].color }} />
                  {CIRCLES[i.cid].name} · {i.mins} min · {i.mode}
                </small>
                <span className="row" style={{ marginTop: 8 }}>
                  <button
                    className="btn g"
                    style={{ padding: '9px 16px' }}
                    onClick={() => {
                      setSched(i)
                      window.scrollTo?.({ top: 0 })
                    }}
                  >
                    Schedule
                  </button>
                  <button
                    className="chip"
                    onClick={() =>
                      upd((p) => {
                        ens(p).ideas = p.ideas.filter((x) => x.id !== i.id)
                        return p
                      })
                    }
                    aria-label={'Delete ' + i.title}
                  >
                    ✕
                  </button>
                </span>
              </div>
            ))}
          </div>
          {!shown.length && <p className="d">No ideas here yet. Add your own below.</p>}
          <div className="card" style={{ marginTop: 22 }}>
            <h3>Add your own idea</h3>
            <p className="d">
              Make it yours: inside jokes, rituals, anything. Choose which circle it belongs to.
            </p>
            <AddIdea
              ids={ids}
              onAdd={(i) => {
                upd((p) => {
                  ens(p).ideas.push(i)
                  return p
                })
                toast('Idea added: ' + i.title)
              }}
            />
          </div>
        </div>
      )}
    </>
  )
}
