// MoodLens backend: Express + SQLite (node:sqlite).
// Serves the REST API, the admin dashboard (/admin), and the built React app (dist/).
import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { DatabaseSync } from 'node:sqlite'
import path from 'node:path'
import fs from 'node:fs'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

const dir = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.join(dir, '..')

// Load .env from project root if present without overriding existing environment variables.
function loadEnvFile(envPath) {
  if (!fs.existsSync(envPath)) return
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/)
  for (const raw of lines) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const eq = line.indexOf('=')
    if (eq === -1) continue
    const key = line.slice(0, eq).trim()
    let val = line.slice(eq + 1).trim()
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1)
    }
    if (key && !(key in process.env)) {
      process.env[key] = val
    }
  }
}

loadEnvFile(path.join(rootDir, '.env'))

const PORT = Number(process.env.PORT) || 3001

function secretOf(envName, fileName, label) {
  if (process.env[envName]) return process.env[envName]
  const filePath = path.join(dir, fileName)
  try {
    return fs.readFileSync(filePath, 'utf8').trim()
  } catch {
    const generated = crypto.randomBytes(24).toString('hex')
    fs.writeFileSync(filePath, generated, { mode: 0o600 })
    console.log(`Generated ${label}: ${generated}  (saved in server/${fileName})`)
    return generated
  }
}

const JWT_SECRET = secretOf('JWT_SECRET', '.jwt-secret', 'JWT secret')
const ADMIN_KEY = secretOf('ADMIN_KEY', '.admin-key', 'ADMIN KEY')

const dbPath = process.env.DB_PATH || path.join(dir, 'moodlens.db')
fs.mkdirSync(path.dirname(dbPath), { recursive: true })

const db = new DatabaseSync(dbPath)
db.exec(fs.readFileSync(path.join(dir, 'schema.sql'), 'utf8'))

const app = express()
app.use(express.json({ limit: '1mb' }))

// Allow cross-origin requests when frontend is hosted separately via VITE_API_URL.
app.use((req, res, next) => {
  const origin = process.env.CORS_ORIGIN || '*'
  res.setHeader('Access-Control-Allow-Origin', origin)
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-admin-key')
  if (req.method === 'OPTIONS') return res.sendStatus(204)
  next()
})

const signToken = (user) => jwt.sign({ uid: user.id }, JWT_SECRET, { expiresIn: '30d' })
const publicUser = (user) => ({ email: user.email, name: user.name })
const EMAIL_RE = /^\S+@\S+\.\S+$/
const loginAttempts = new Map()
const queryLogs = []
const startedAt = new Date().toISOString()

function recordQuery(route, action, sql, params = [], outcome = 'ok', ms = 0) {
  queryLogs.unshift({
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    at: new Date().toISOString(),
    route,
    action,
    sql: sql.replace(/\s+/g, ' ').trim(),
    params,
    outcome,
    ms: Number(ms.toFixed(2)),
  })
  if (queryLogs.length > 50) queryLogs.length = 50
}

function runTimed(route, action, sql, params, fn) {
  const t0 = performance.now()
  try {
    const out = fn()
    recordQuery(route, action, sql, params, 'ok', performance.now() - t0)
    return out
  } catch (err) {
    recordQuery(route, action, sql, params, `error: ${err.message}`, performance.now() - t0)
    throw err
  }
}

function isRateLimited(key) {
  const now = Date.now()
  const recent = (loginAttempts.get(key) || []).filter((ts) => now - ts < 600_000)
  recent.push(now)
  loginAttempts.set(key, recent)
  return recent.length > 10
}

function auth(req, res, next) {
  try {
    const raw = req.headers.authorization || ''
    const token = raw.startsWith('Bearer ') ? raw.slice(7).trim() : raw.trim()
    const payload = jwt.verify(token, JWT_SECRET)
    const sql = 'SELECT id FROM users WHERE id = ?'
    const exists = runTimed(req.path, 'auth.verifyUser', sql, [`uid:${payload.uid}`], () =>
      db.prepare(sql).get(payload.uid)
    )
    if (!exists) return res.status(401).json({ error: 'Please log in again.' })
    req.uid = payload.uid
    next()
  } catch {
    res.status(401).json({ error: 'Please log in again.' })
  }
}

function admin(req, res, next) {
  const given = Buffer.from(String(req.headers['x-admin-key'] || ''))
  const expected = Buffer.from(ADMIN_KEY)
  if (given.length === expected.length && crypto.timingSafeEqual(given, expected)) {
    return next()
  }
  res.status(401).json({ error: 'Wrong admin key.' })
}

app.get('/api/health', (_, res) => {
  const sql = 'SELECT 1'
  runTimed('/api/health', 'db.ping', sql, [], () => db.prepare(sql).get())
  res.json({ ok: true, app: 'moodlens', db: 'sqlite' })
})

app.post('/api/signup', async (req, res, next) => {
  try {
    const { name = '', email = '', password = '' } = req.body || {}
    const cleanEmail = String(email).trim().toLowerCase()
    const cleanName = String(name).trim().slice(0, 60)

    if (!cleanName) return res.status(400).json({ error: 'Tell us your name.' })
    if (!EMAIL_RE.test(cleanEmail))
      return res.status(400).json({ error: 'Enter a valid email address.' })
    if (String(password).length < 8 || !/\d/.test(password)) {
      return res.status(400).json({ error: 'Password needs 8+ characters and a number.' })
    }
    const dupSql = 'SELECT 1 FROM users WHERE email = ?'
    const dup = runTimed('/api/signup', 'signup.checkEmail', dupSql, [cleanEmail], () =>
      db.prepare(dupSql).get(cleanEmail)
    )
    if (dup) {
      return res.status(409).json({ error: 'That email already has an account. Try logging in.' })
    }

    const hash = await bcrypt.hash(String(password), 10)
    const insSql =
      'INSERT INTO users (email, name, pass_hash, last_login) VALUES (?, ?, ?, CURRENT_TIMESTAMP)'
    const result = runTimed(
      '/api/signup',
      'signup.insertUser',
      insSql,
      [cleanEmail, cleanName, '[bcrypt-hash]'],
      () => db.prepare(insSql).run(cleanEmail, cleanName, hash)
    )

    res.json({
      token: signToken({ id: Number(result.lastInsertRowid) }),
      user: { email: cleanEmail, name: cleanName },
    })
  } catch (err) {
    next(err)
  }
})

app.post('/api/login', async (req, res, next) => {
  try {
    const cleanEmail = String(req.body?.email || '')
      .trim()
      .toLowerCase()
    const password = String(req.body?.password || '')

    if (isRateLimited(`${req.ip}:${cleanEmail}`)) {
      return res.status(429).json({ error: 'Too many attempts. Try again in a few minutes.' })
    }

    const findSql = 'SELECT * FROM users WHERE email = ?'
    const user = runTimed('/api/login', 'login.findUser', findSql, [cleanEmail], () =>
      db.prepare(findSql).get(cleanEmail)
    )
    if (!user) return res.status(401).json({ error: 'No account with that email. Create one?' })

    const valid = await bcrypt.compare(password, user.pass_hash)
    if (!valid) {
      recordQuery(
        '/api/login',
        'login.passwordMismatch',
        'bcrypt.compare(password, user.pass_hash)',
        [cleanEmail],
        'denied: wrong password',
        0
      )
      return res.status(401).json({ error: 'Wrong password. Try again.' })
    }

    const updSql = 'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?'
    runTimed('/api/login', 'login.updateLastLogin', updSql, [`uid:${user.id}`], () =>
      db.prepare(updSql).run(user.id)
    )
    res.json({ token: signToken(user), user: publicUser(user) })
  } catch (err) {
    next(err)
  }
})

app.get('/api/data', auth, (req, res) => {
  const sql = 'SELECT json FROM user_data WHERE user_id = ?'
  const row = runTimed('/api/data', 'data.load', sql, [`uid:${req.uid}`], () =>
    db.prepare(sql).get(req.uid)
  )
  res.json({ data: row ? JSON.parse(row.json) : null })
})

app.put('/api/data', auth, (req, res) => {
  const data = req.body?.data
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return res.status(400).json({ error: 'Invalid data.' })
  }
  const serialized = JSON.stringify(data)
  const sql = `INSERT INTO user_data (user_id, json, updated_at)
     VALUES (?, ?, CURRENT_TIMESTAMP)
     ON CONFLICT(user_id) DO UPDATE SET json = excluded.json, updated_at = CURRENT_TIMESTAMP`
  runTimed('/api/data', 'data.upsert', sql, [`uid:${req.uid}`, `${serialized.length} bytes`], () =>
    db.prepare(sql).run(req.uid, serialized)
  )
  res.json({ ok: true })
})

app.patch('/api/me', auth, (req, res) => {
  const cleanName = String(req.body?.name || '')
    .trim()
    .slice(0, 60)
  if (!cleanName) return res.status(400).json({ error: 'Name cannot be empty.' })
  const sql = 'UPDATE users SET name = ? WHERE id = ?'
  runTimed('/api/me', 'profile.updateName', sql, [cleanName, `uid:${req.uid}`], () =>
    db.prepare(sql).run(cleanName, req.uid)
  )
  res.json({ ok: true })
})

app.delete('/api/account', auth, (req, res) => {
  const sql = 'DELETE FROM users WHERE id = ?'
  runTimed('/api/account', 'account.delete', sql, [`uid:${req.uid}`], () =>
    db.prepare(sql).run(req.uid)
  )
  res.json({ ok: true })
})

const getAllUserRows = () =>
  db
    .prepare(
      `SELECT u.id, u.email, u.name, u.created_at, u.last_login, d.json, d.updated_at
       FROM users u
       LEFT JOIN user_data d ON d.user_id = u.id
       ORDER BY u.id DESC`
    )
    .all()

function summarizeRow(row) {
  let data = {}
  try {
    data = JSON.parse(row.json || '{}')
  } catch {
    data = {}
  }
  const circles = Object.values(data.circles || {})
  const members = circles.flatMap((c) => c.members || [])
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    created_at: row.created_at,
    last_login: row.last_login,
    updated_at: row.updated_at,
    circles: Object.keys(data.circles || {}),
    people: members.length,
    connected: members.filter((m) => m.status === 'connected').length,
    pulses: (data.pulses || []).length,
    plans: (data.plans || []).length,
    journal: (data.journal || []).length,
  }
}

app.get('/api/admin/users', admin, (_, res) => {
  res.json({ users: getAllUserRows().map(summarizeRow) })
})

app.get('/api/admin/users/:id', admin, (req, res) => {
  const row = getAllUserRows().find((x) => x.id === Number(req.params.id))
  if (!row) return res.status(404).json({ error: 'Not found' })
  res.json({ user: summarizeRow(row), data: row.json ? JSON.parse(row.json) : null })
})

app.get('/api/admin/export', admin, (_, res) => {
  res.setHeader('Content-Disposition', 'attachment; filename=moodlens-export.json')
  res.json(
    getAllUserRows().map((row) => ({
      ...summarizeRow(row),
      data: row.json ? JSON.parse(row.json) : null,
    }))
  )
})

app.get('/api/admin/export.csv', admin, (_, res) => {
  const csvCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`
  const headers = [
    'id',
    'name',
    'email',
    'created_at',
    'last_login',
    'circles',
    'people',
    'connected',
    'pulses',
    'plans',
  ]
  res.setHeader('Content-Type', 'text/csv')
  res.setHeader('Content-Disposition', 'attachment; filename=moodlens-users.csv')
  const rows = getAllUserRows()
    .map(summarizeRow)
    .map((u) => headers.map((k) => csvCell(Array.isArray(u[k]) ? u[k].join(' ') : u[k])).join(','))
  res.send([headers.join(','), ...rows].join('\n'))
})

app.get('/api/inspector/overview', (_, res) => {
  const ping = db.prepare('SELECT 1 AS ok').get()
  const schema = db
    .prepare(
      "SELECT name, sql FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
    )
    .all()
  const users = db
    .prepare(
      "SELECT id, email, name, substr(pass_hash, 1, 18) || '...' AS pass_hash_preview, created_at, last_login FROM users ORDER BY id DESC"
    )
    .all()
  const userData = db
    .prepare(
      'SELECT user_id, length(json) AS bytes, updated_at, json FROM user_data ORDER BY updated_at DESC'
    )
    .all()
  const backendSource = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8')

  res.json({
    connected: ping?.ok === 1,
    backend: {
      runtime: `Node.js ${process.version}`,
      framework: 'Express 4',
      database: 'SQLite (node:sqlite, WAL mode)',
      dbPath,
      startedAt,
      uptimeSec: Math.round(process.uptime()),
      routes: [
        {
          method: 'GET',
          path: '/api/health',
          auth: 'none',
          desc: 'Verifies server & SQLite connection',
        },
        {
          method: 'POST',
          path: '/api/signup',
          auth: 'none',
          desc: 'Validates input, hashes password (bcrypt), inserts user, returns JWT',
        },
        {
          method: 'POST',
          path: '/api/login',
          auth: 'none (rate-limited)',
          desc: 'Finds user by email, compares bcrypt hash, updates last_login, returns JWT',
        },
        {
          method: 'GET',
          path: '/api/data',
          auth: 'Bearer JWT',
          desc: 'Loads saved circles, pulses, plans JSON for user',
        },
        {
          method: 'PUT',
          path: '/api/data',
          auth: 'Bearer JWT',
          desc: 'Upserts circles, pulses, plans JSON for user',
        },
        { method: 'PATCH', path: '/api/me', auth: 'Bearer JWT', desc: 'Updates user display name' },
        {
          method: 'DELETE',
          path: '/api/account',
          auth: 'Bearer JWT',
          desc: 'Deletes user and cascades user_data cleanup',
        },
        {
          method: 'GET',
          path: '/api/admin/users',
          auth: 'x-admin-key',
          desc: 'Lists all users with summary counts',
        },
        {
          method: 'GET',
          path: '/api/admin/export(.csv)',
          auth: 'x-admin-key',
          desc: 'Exports database as JSON or CSV',
        },
        {
          method: 'GET',
          path: '/inspector',
          auth: 'none',
          desc: 'Live Backend, SQL Queries & SQLite Database Viewer',
        },
      ],
    },
    schema,
    users,
    userData,
    queryCatalog: [
      {
        name: 'Login — Lookup user by email',
        route: 'POST /api/login',
        sql: 'SELECT * FROM users WHERE email = ?',
      },
      {
        name: 'Login — Record login timestamp',
        route: 'POST /api/login',
        sql: 'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?',
      },
      {
        name: 'Signup — Check duplicate email',
        route: 'POST /api/signup',
        sql: 'SELECT 1 FROM users WHERE email = ?',
      },
      {
        name: 'Signup — Insert new user (bcrypt)',
        route: 'POST /api/signup',
        sql: 'INSERT INTO users (email, name, pass_hash, last_login) VALUES (?, ?, ?, CURRENT_TIMESTAMP)',
      },
      {
        name: 'Auth middleware — Verify JWT user exists',
        route: 'JWT protected routes',
        sql: 'SELECT id FROM users WHERE id = ?',
      },
      {
        name: 'Load user data',
        route: 'GET /api/data',
        sql: 'SELECT json FROM user_data WHERE user_id = ?',
      },
      {
        name: 'Save / upsert user data',
        route: 'PUT /api/data',
        sql: 'INSERT INTO user_data (user_id, json, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP) ON CONFLICT(user_id) DO UPDATE SET json = excluded.json, updated_at = CURRENT_TIMESTAMP',
      },
      {
        name: 'Update display name',
        route: 'PATCH /api/me',
        sql: 'UPDATE users SET name = ? WHERE id = ?',
      },
      {
        name: 'Delete account (cascade)',
        route: 'DELETE /api/account',
        sql: 'DELETE FROM users WHERE id = ?',
      },
      {
        name: 'Admin — Join users & user_data',
        route: 'GET /api/admin/*',
        sql: 'SELECT u.id, u.email, u.name, u.created_at, u.last_login, d.json, d.updated_at FROM users u LEFT JOIN user_data d ON d.user_id = u.id ORDER BY u.id DESC',
      },
    ],
    queryLogs,
    backendSource,
  })
})

app.use('/api', (_, res) => res.status(404).json({ error: 'Not found' }))

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: 'Internal server error.' })
})

app.get('/admin', (_, res) => {
  res.sendFile(path.join(dir, 'admin.html'))
})

app.get('/inspector', (_, res) => {
  res.sendFile(path.join(dir, 'inspector.html'))
})

const distDir = path.join(rootDir, 'dist')
app.use(express.static(distDir))
app.get('*', (_, res) => {
  const indexHtml = path.join(distDir, 'index.html')
  if (fs.existsSync(indexHtml)) {
    return res.sendFile(indexHtml)
  }
  res.status(200).send('API running. Build the frontend with: npm run build')
})

const server = app.listen(PORT, () => {
  console.log(
    `MoodLens running on http://localhost:${PORT}  ·  Inspector: http://localhost:${PORT}/inspector  ·  Admin: http://localhost:${PORT}/admin`
  )
})

process.on('SIGINT', () => {
  server.close(() => {
    db.close()
    process.exit(0)
  })
})
