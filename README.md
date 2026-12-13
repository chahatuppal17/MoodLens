<p align="center"><img src="docs/banner.png" alt="MoodLens: stay close, however far" width="100%"></p>

# MoodLens

A mutual daily check-in for the people you miss. You pick the circles you need (Family, Friends, Partner), invite people from other time zones, and each day you both see how the other is doing. Nobody can watch without being watched back.

Built with React, Express and SQLite.

## Why I built it

Long-distance relationships rarely end with a fight. They fade through skipped calls and "I'm fine" messages that weren't true. MoodLens is one small signal a day that both sides can see, without the pressure of a full conversation.

You only use the circles you need. If it's just your family, you start with one circle and add others later.

## What it does

- **Three circles, each with its own rules.** Family (up to 8 people), Friends (up to 5), Partner (exactly 1).
- **Onboarding.** Choose one, two or all three circles, then invite people by name, relationship, contact and time zone.
- **Invites.** A link per person, pending and connected states, and a code for each circle.
- **Daily pulse.** A mood and a short note sent to the circles you choose, with a weekly warmth score.
- **Plans.** Date ideas you can edit per circle, scheduled on a month calendar, marked proposed or confirmed, exportable to `.ics`.
- **Circle extras.** A daily question for family, a social battery for friends, a move-in countdown for partners.
- **Tools.** Tone Bridge rewrites a blunt message more gently before you send it. Golden Hour Finder shows the hours when two time zones are both awake.
- **Accounts.** Sign up and log in with bcrypt-hashed passwords and JWT sessions.
- **Admin dashboard.** Every user and their activity, with JSON and CSV export.
- Dark mode and a responsive layout.

## Stack

| | |
|---|---|
| Frontend | React 18, Vite 5, plain CSS |
| Backend | Node 22, Express 4, `node:sqlite` |
| Auth | bcryptjs, JSON Web Tokens |
| Tests / CI | `node:test`, GitHub Actions |
| Deploy | Render blueprint or Docker |

## Running it locally

Needs Node 22.5 or newer (for the built-in `node:sqlite`).

```bash
git clone https://github.com/chahatuppal17/moodlens.git
cd moodlens
npm install
cp .env.example .env     # then fill in ADMIN_KEY and JWT_SECRET
npm run build
npm start                # http://localhost:3001
```

For development with hot reload, run these in two terminals:

```bash
npm run server           # API on :3001
npm run dev              # Vite on :5173, proxies /api to the server
```

No account needed to look around: use **Continue with demo account** on the login screen.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server |
| `npm run build` | Production build into `dist/` |
| `npm start` | Express server: API, admin dashboard and the built app |
| `npm test` | Starts the server on a temporary database and runs the API tests |

### Environment variables

| Variable | Purpose |
|---|---|
| `ADMIN_KEY` | Protects `/admin` and the export endpoints. Generated into `server/.admin-key` if unset. |
| `JWT_SECRET` | Signs login tokens. Generated into `server/.jwt-secret` if unset. |
| `DB_PATH` | SQLite file location. Point it at a persistent disk in production. |
| `PORT` | Server port. Defaults to 3001. |
| `VITE_API_URL` | Frontend only. Set it when the API lives on another origin. |

## Project layout

```
moodlens/
├── src/
│   ├── components/   Landing, Auth, Authed, Onboarding, Dashboard, Plans, People
│   ├── lib/          store.js (circle rules, state hooks), net.js (API client)
│   ├── assets/       logo and mark
│   └── styles.css
├── public/           favicon
├── server/           Express API, schema.sql, admin and inspector pages
├── tests/            API integration tests
├── docs/             architecture, API reference, banner, brand files
└── .github/          CI workflow, issue and PR templates
```

More detail in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/API.md](docs/API.md).

## Admin dashboard

Open `/admin` and enter your `ADMIN_KEY`. It lists users with signup and last-login dates, circles, people added, pulses and plans, a full JSON view per user, and JSON and CSV downloads.

## Deployment

- **Render:** `render.yaml` is included. Persistent disks need a paid plan; on the free tier the SQLite file resets on each deploy.
- **Docker:** `docker build -t moodlens .` then `docker run -p 3001:3001 -e ADMIN_KEY=... -e JWT_SECRET=... -v moodlens-data:/data moodlens`
- **Static hosting:** if no API is reachable, the app falls back to browser-only storage, so the demo still works.

## Security

MoodLens stores personal data, so if you deploy it publicly use HTTPS, set your own secrets, and be clear with users about what is kept. See [SECURITY.md](SECURITY.md).

## Roadmap

- [x] Accounts, circles, invites, pulses, plans, calendar
- [x] Backend with admin dashboard and exports
- [ ] Cross-user invites (accepting a circle invite from a different account)
- [ ] Relational schema instead of one JSON document per user
- [ ] Email verification and password reset
- [ ] Reminders for the daily pulse
- [ ] Voice pulses
- [ ] Voting on plans between circle members

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Author

Built by Chahat, B.Tech CSE (AI/ML), Chitkara University.

## License

[MIT](LICENSE)
