# Architecture

```
Browser (React 18 + Vite)
  Landing → Auth → Onboarding → Dashboard (Overview · Circles · Plans · Tools · Settings)
        │  fetch /api/*  (JWT in Authorization header)
        ▼
Express server (server/index.js)
  auth routes · user-data routes · admin routes · static frontend
        │
        ▼
SQLite (node:sqlite)   users(id, email, name, pass_hash, created_at, last_login)
                       user_data(user_id, json, updated_at)
```

## Key decisions
- **One JSON document per user.** Circles, members, pulses, ideas and plans live in a single JSON blob. It keeps the prototype simple and makes the admin export trivial. Moving to relational tables (or Postgres) is on the roadmap for cross-user features.
- **Optimistic local state, debounced sync.** The UI reads and writes local state instantly and pushes to the server 500 ms after the last change.
- **Offline fallback.** If no server answers (static hosting), the client falls back to browser-only storage, so the demo always works.
- **Circle rules live in one place** (`src/lib/store.js`): Family up to 8 people, Friends up to 5, Partner exactly 1.
- **Single deployable.** The Express server also serves the built React app, so one service runs everything.

## Frontend layout
| File | Responsibility |
|---|---|
| `src/main.jsx` | Mounts the app and loads the stylesheet |
| `src/App.jsx` | Session, theme, toast, switching between landing and app |
| `src/components/Landing.jsx` | Marketing page |
| `src/components/Auth.jsx` | Login and signup modal, server auth with local fallback |
| `src/components/Authed.jsx` | Loads the user's data, then shows onboarding or the dashboard |
| `src/components/Onboarding.jsx` | Two-step setup: choose circles, add people |
| `src/components/Dashboard.jsx` | Sidebar, overview, circle views, tools, settings |
| `src/components/Plans.jsx` | Date ideas, calendar, plan status, `.ics` export |
| `src/components/People.jsx` | Add-person form, member rows, invite links |
| `src/lib/store.js` | Circle definitions, default ideas, demo data, data hook |
| `src/lib/net.js` | API client |
