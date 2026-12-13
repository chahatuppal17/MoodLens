// Thin client for the MoodLens backend. If no server answers (e.g. static hosting), callers fall back to local mode.
const BASE = import.meta.env.VITE_API_URL || ''
async function call(path, { method = 'GET', token, body } = {}) {
  let r
  try {
    r = await fetch(BASE + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw Object.assign(new Error('offline'), { offline: true })
  }
  if (!(r.headers.get('content-type') || '').includes('json'))
    throw Object.assign(new Error('offline'), { offline: true })
  const j = await r.json()
  if (!r.ok) throw Object.assign(new Error(j.error || 'Request failed'), { status: r.status })
  return j
}
export const serverAuth = (kind, body) => call('/api/' + kind, { method: 'POST', body })
export const fetchData = (t) => call('/api/data', { token: t }).then((j) => j.data)
export const pushData = (t, data) => call('/api/data', { method: 'PUT', token: t, body: { data } })
export const updateName = (t, name) =>
  call('/api/me', { method: 'PATCH', token: t, body: { name } })
export const deleteAccount = (t) => call('/api/account', { method: 'DELETE', token: t })
