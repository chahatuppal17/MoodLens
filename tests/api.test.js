// Integration tests: boots the real server on a temp database and exercises the API.
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

const PORT = 3900 + Math.floor(Math.random() * 90)
const BASE = `http://localhost:${PORT}`
const ADMIN_KEY = 'test-admin-key'

let proc
let tmp
let token

const reqJson = (p, { method = 'GET', body, headers = {} } = {}) =>
  fetch(BASE + p, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  }).then(async (r) => ({ s: r.status, b: await r.json().catch(() => null), h: r.headers }))

before(async () => {
  tmp = mkdtempSync(path.join(tmpdir(), 'ml-'))
  proc = spawn('node', ['server/index.js'], {
    env: {
      ...process.env,
      PORT: String(PORT),
      DB_PATH: path.join(tmp, 't.db'),
      ADMIN_KEY,
      JWT_SECRET: 'test-secret',
    },
    stdio: 'ignore',
  })
  for (let i = 0; i < 50; i++) {
    try {
      if ((await reqJson('/api/health')).s === 200) return
    } catch {}
    await new Promise((r) => setTimeout(r, 100))
  }
  throw new Error('server did not start')
})

after(async () => {
  if (proc && proc.exitCode === null) {
    const exited = new Promise((resolve) => proc.once('exit', resolve))
    proc.kill()
    await Promise.race([exited, new Promise((r) => setTimeout(r, 2000))])
  }
  if (tmp) {
    rmSync(tmp, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 })
  }
})

test('rejects weak passwords', async () => {
  const r = await reqJson('/api/signup', {
    method: 'POST',
    body: { name: 'A', email: 'a@x.com', password: 'short' },
  })
  assert.equal(r.s, 400)
})

test('signs up and returns a token', async () => {
  const r = await reqJson('/api/signup', {
    method: 'POST',
    body: { name: 'Test User', email: 't@x.com', password: 'hello1234' },
  })
  assert.equal(r.s, 200)
  assert.ok(r.b.token)
  assert.equal(r.b.user.email, 't@x.com')
  token = r.b.token
})

test('blocks duplicate emails', async () => {
  const r = await reqJson('/api/signup', {
    method: 'POST',
    body: { name: 'T', email: 'T@x.com', password: 'hello1234' },
  })
  assert.equal(r.s, 409)
})

test('rejects a wrong password and accepts the right one', async () => {
  assert.equal(
    (
      await reqJson('/api/login', {
        method: 'POST',
        body: { email: 't@x.com', password: 'nope12345' },
      })
    ).s,
    401
  )
  assert.equal(
    (
      await reqJson('/api/login', {
        method: 'POST',
        body: { email: 't@x.com', password: 'hello1234' },
      })
    ).s,
    200
  )
})

test('requires auth for user data', async () => {
  assert.equal((await reqJson('/api/data')).s, 401)
})

test('saves, updates name, and loads user data', async () => {
  const auth = { Authorization: 'Bearer ' + token }
  assert.equal((await reqJson('/api/data', { headers: auth })).b.data, null)
  assert.equal(
    (await reqJson('/api/data', { method: 'PUT', headers: auth, body: { data: [] } })).s,
    400
  )

  await reqJson('/api/data', {
    method: 'PUT',
    headers: auth,
    body: {
      data: {
        circles: { family: { members: [{ name: 'Ma', status: 'connected' }] } },
        pulses: [1],
        plans: [1],
      },
    },
  })
  assert.equal((await reqJson('/api/data', { headers: auth })).b.data.pulses.length, 1)

  assert.equal(
    (await reqJson('/api/me', { method: 'PATCH', headers: auth, body: { name: '   ' } })).s,
    400
  )
  assert.equal(
    (await reqJson('/api/me', { method: 'PATCH', headers: auth, body: { name: 'Updated Name' } }))
      .s,
    200
  )
})

test('protects and serves the admin API and exports', async () => {
  assert.equal((await reqJson('/api/admin/users', { headers: { 'x-admin-key': 'bad' } })).s, 401)
  const r = await reqJson('/api/admin/users', { headers: { 'x-admin-key': ADMIN_KEY } })
  assert.equal(r.s, 200)
  assert.equal(r.b.users[0].people, 1)
  assert.equal(r.b.users[0].name, 'Updated Name')

  const detail = await reqJson(`/api/admin/users/${r.b.users[0].id}`, {
    headers: { 'x-admin-key': ADMIN_KEY },
  })
  assert.equal(detail.s, 200)
  assert.equal(detail.b.data.pulses.length, 1)

  const jsonExport = await reqJson('/api/admin/export', { headers: { 'x-admin-key': ADMIN_KEY } })
  assert.equal(jsonExport.s, 200)
  assert.equal(jsonExport.b.length, 1)

  const csvRes = await fetch(BASE + '/api/admin/export.csv', {
    headers: { 'x-admin-key': ADMIN_KEY },
  })
  assert.equal(csvRes.status, 200)
  const csvText = await csvRes.text()
  assert.match(csvText, /t@x\.com/)
})

test('serves backend and database inspector page and overview API', async () => {
  const htmlRes = await fetch(BASE + '/inspector')
  assert.equal(htmlRes.status, 200)
  const html = await htmlRes.text()
  assert.match(html, /MoodLens Backend &amp; Database Inspector/)

  const ov = await reqJson('/api/inspector/overview')
  assert.equal(ov.s, 200)
  assert.equal(ov.b.connected, true)
  assert.ok(ov.b.users.length >= 1)
  assert.ok(ov.b.queryLogs.length >= 1)
  assert.ok(ov.b.queryCatalog.length >= 5)
  assert.ok(!JSON.stringify(ov.b.users).includes('hello1234'))
})

test('deletes an account and invalidates its token', async () => {
  const auth = { Authorization: 'Bearer ' + token }
  assert.equal((await reqJson('/api/account', { method: 'DELETE', headers: auth })).s, 200)
  assert.equal((await reqJson('/api/data', { headers: auth })).s, 401)
  assert.equal(
    (await reqJson('/api/admin/users', { headers: { 'x-admin-key': ADMIN_KEY } })).b.users.length,
    0
  )
})
