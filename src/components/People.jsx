import { useState, useEffect } from 'react'
import { CIRCLES, ZONES, uid, code, avatarColor, toast } from '../lib/store.js'
export function useNow() {
  const [n, setN] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setN(Date.now()), 30000)
    return () => clearInterval(t)
  }, [])
  return n
}
export const link = (c) => `https://moodlens.app/join/${c}`
export const copy = (t, m) => {
  navigator.clipboard
    ? navigator.clipboard.writeText(t).then(
        () => toast(m),
        () => toast(t)
      )
    : toast(t)
}
export function Avatar({ name, small }) {
  return (
    <span className={'ava' + (small ? ' s' : '')} style={{ background: avatarColor(name) }}>
      {name[0].toUpperCase()}
    </span>
  )
}
export function AddPerson({ cid, members, onAdd }) {
  const c = CIRCLES[cid],
    [f, setF] = useState({ name: '', rel: c.rels[0], contact: '', tz: 'Asia/Kolkata' }),
    [err, setErr] = useState(''),
    set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  if (members.length >= c.max)
    return (
      <p className="d" style={{ margin: '10px 0 0' }}>
        {c.name} circle is full ({c.max} {c.max === 1 ? 'person' : 'people'}).
        {cid === 'partner' ? ' Partner is a two-person circle by design.' : ''}
      </p>
    )
  const submit = (e) => {
    e.preventDefault()
    if (!f.name.trim()) return setErr('Add their name.')
    if (!/^\S+@\S+\.\S+$|^\+?[\d\s-]{7,}$/.test(f.contact.trim()))
      return setErr('Enter a valid email or phone number.')
    setErr('')
    onAdd({
      id: uid(),
      name: f.name.trim(),
      rel: f.rel,
      contact: f.contact.trim(),
      tz: f.tz,
      status: 'invited',
      code: code(),
    })
    setF({ ...f, name: '', contact: '' })
  }
  return (
    <form onSubmit={submit} noValidate style={{ marginTop: 14 }}>
      <div className="fg">
        <label className="f">
          Name
          <input
            type="text"
            value={f.name}
            onChange={set('name')}
            placeholder={cid === 'partner' ? 'Marcus' : 'Ma'}
          />
        </label>
        <label className="f">
          Relationship
          <select value={f.rel} onChange={set('rel')}>
            {c.rels.map((r) => (
              <option key={r}>{r}</option>
            ))}
          </select>
        </label>
        <label className="f">
          Email or phone
          <input
            type="text"
            value={f.contact}
            onChange={set('contact')}
            placeholder="name@example.com"
          />
        </label>
        <label className="f">
          Their time zone
          <select value={f.tz} onChange={set('tz')}>
            {ZONES.map(([z, n]) => (
              <option key={z} value={z}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="er">{err}</div>
      <button className="btn g">
        Send invite ({members.length}/{c.max})
      </button>
    </form>
  )
}
export function MemberRow({ m, now, onRemove, onAccept }) {
  const t = new Date(now).toLocaleTimeString('en-US', {
      timeZone: m.tz,
      hour: '2-digit',
      minute: '2-digit',
    }),
    ok = m.status === 'connected'
  return (
    <div className="mb">
      <Avatar name={m.name} />
      <div className="nm">
        <b>{m.name}</b>
        <small>
          {m.rel} · {t} local
        </small>
      </div>
      <span className={'sx ' + (ok ? 'ok' : 'pd')}>{ok ? 'Connected' : 'Invite sent'}</span>
      <span className="row">
        {!ok && (
          <>
            <button className="chip" onClick={() => copy(link(m.code), 'Invite link copied')}>
              Copy link
            </button>
            <button className="chip" title="Demo only: pretend they accepted" onClick={onAccept}>
              Mark accepted
            </button>
          </>
        )}
        <button className="chip" onClick={onRemove} aria-label={'Remove ' + m.name}>
          ✕
        </button>
      </span>
    </div>
  )
}
