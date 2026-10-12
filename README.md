<p align="center"><img src="docs/banner.png" alt="MoodLens: stay close, however far" width="100%"></p>

<h1 align="center">MoodLens</h1>
<p align="center"><b>A mutual daily check-in for the people you miss.</b><br>Family, Friends and Partner circles across time zones.</p>

<p align="center">
  <a href="https://github.com/YOUR_USERNAME/moodlens/actions/workflows/ci.yml"><img src="https://github.com/YOUR_USERNAME/moodlens/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white" alt="React 18">
  <img src="https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white" alt="Vite 5">
  <img src="https://img.shields.io/badge/Node-%E2%89%A522.5-339933?logo=node.js&logoColor=white" alt="Node 22.5+">
  <img src="https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white" alt="SQLite">
  <img src="https://img.shields.io/badge/license-MIT-blue" alt="MIT">
</p>

<p align="center"><a href="https://YOUR-LIVE-LINK.onrender.com"><b>Live demo</b></a> · <a href="docs/ARCHITECTURE.md">Architecture</a> · <a href="docs/API.md">API reference</a></p>

---

## Why MoodLens

Long-distance relationships fail quietly: a skipped call, a "fine" that wasn't. MoodLens is one tiny signal a day that **both sides see**. Nobody watches without being watched back.

You only add the circles you need. Just family? Start with one circle and add the rest later.

## Screenshots

> Add your screenshots to `docs/` and replace the paths below.

| Landing | Choose circles | Circle view | Calendar |
|---|---|---|---|
| ![](docs/landing.png) | ![](docs/onboarding.png) | ![](docs/circle.png) | ![](docs/calendar.png) |

## Features

- **Three circles with their own rules:** Family (up to 8), Friends (up to 5), Partner (exactly 1)
- **Onboarding:** choose one, two or all three circles, then invite people by name, relationship, contact and time zone
- **Invites:** per-person invite link, pending and connected states, circle invite codes
- **Daily pulse:** mood plus a short note, sent to the circles you choose, with a warmth score and 7-day history
- **Plans and date ideas:** customise your own ideas per circle, schedule them, track proposed vs confirmed, export to `.ics`
- **Calendar:** month view colour-coded by circle, with day details and an upcoming list
- **Circle-specific features:** family daily question, friends' social battery, partner reunion countdown
- **Tools:** Tone Bridge (softens a message before you send it) and Golden Hour Finder (hours when you're both awake)
- **Accounts:** signup and login with validation, bcrypt-hashed passwords, JWT sessions
- **Admin dashboard:** every user, their activity, JSON and CSV export
- **Dark mode**, responsive layout, keyboard-friendly forms

## Tech stack

| Layer | Choice |
|---|---|
| Frontend | React 18, Vite 5, plain CSS with design tokens |
| Backend | Node 22, Express 4, `node:sqlite` |
| Auth | bcryptjs, JSON Web Tokens |
| Tests and CI | `node:test`, GitHub Actions |
| Deploy | Render blueprint or Docker |

## Getting started

Requires **Node 22.5+**.

```bash
git clone https://github.com/YOUR_USERNAME/moodlens.git
cd moodlens
npm install
cp .env.example .env        # then edit the values
npm run build
ADMIN_KEY=your-long-secret npm start     # http://localhost:3001
```

Development with hot reload (two terminals):

```bash
npm run server     # API on :3001
npm run dev        # Vite on :5173, proxies /api
```

Try it instantly with **Continue with demo account** on the login screen.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | Production build into `dist/` |
| `npm start` | Express server (serves API, admin and built app) |
| `npm test` | Boots the server on a temp database and runs the API tests |

## Admin dashboard

Open `/admin` and enter your `ADMIN_KEY`. You see users, signup and last-login dates, circles, people added, pulses and plans, a full JSON view per user, and JSON/CSV downloads.

## Environment variables

| Variable | Purpose |
|---|---|
| `ADMIN_KEY` | Protects `/admin` and export endpoints (auto-generated into `server/.admin-key` if unset) |
| `JWT_SECRET` | Signs login tokens (auto-generated if unset) |
| `DB_PATH` | SQLite file location. Use a persistent disk in production |
| `PORT` | Server port (default 3001) |
| `VITE_API_URL` | Frontend only, when the API is on another origin |

## Deployment

- **Render:** `render.yaml` is included (build `npm install && npm run build`, start `npm start`). Persistent disks need a paid plan; without one the database resets on redeploy.
- **Docker:** `docker build -t moodlens . && docker run -p 3001:3001 -e ADMIN_KEY=... -e JWT_SECRET=... -v moodlens-data:/data moodlens`
- **Static preview:** if no server is reachable, the app falls back to browser-only mode so the demo still works.

## Project structure

```
moodlens/
├── src/            React app (Landing, Auth, Onboarding, Dashboard, Plans, People)
├── server/         Express API, SQLite, admin dashboard
├── tests/          API integration tests
├── docs/           Architecture, API reference, banner
└── .github/        CI workflow, issue and PR templates
```

## Security and privacy

MoodLens stores personal data. Passwords are bcrypt-hashed, sessions are signed JWTs, login attempts are rate limited, and the admin API needs a secret key. If you deploy it publicly, use HTTPS, keep your keys secret, and tell users what is stored. See [SECURITY.md](SECURITY.md).

## Roadmap

- [x] Accounts, circles, invites, pulses, plans, calendar
- [x] Backend with admin dashboard and exports
- [ ] Real cross-user invites (accept a circle invite from another account)
- [ ] Relational schema or Postgres for shared circle data
- [ ] Email verification and password reset
- [ ] Push or email reminders for the daily pulse
- [ ] Voice pulse recording and playback
- [ ] Plan voting between circle members

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Author

Designed and built by **Chahat**, B.Tech CSE (AI/ML), Chitkara University.

## License

[MIT](LICENSE)
