 <p align="center">
  <img src="docs/banner.png" alt="MoodLens: stay close, however far" width="100%">
</p>

# MoodLens

### Stay close, however far. 💜

**A mutual daily check-in platform for the people you miss.**

MoodLens helps people maintain meaningful connections across distances, busy schedules, and different time zones.

Choose the circles that matter to you — **Family, Friends, or Partner** — and stay connected through daily mood check-ins, thoughtful messages, shared plans, and personalized relationship tools.

The idea is simple: **Nobody can watch without being watched back.** Every connection is mutual.

Built using **React, Vite, Node.js, Express, and SQLite**.

## Live Demo

**Website:** [MoodLens Live](YOUR_VERCEL_URL)

**Source Code:** [GitHub Repository](https://github.com/chahatuppal17/moodlens)

> The frontend is deployed on Vercel. The application supports a browser-only demo mode when the backend is unavailable. Backend hosting and persistent database storage must be configured separately for production accounts.

## Why I Built MoodLens

Long-distance relationships rarely end with a fight.

Sometimes, they slowly fade through missed calls, busy schedules, different time zones, and the familiar message:

*"I'm fine."*

Even when everything isn't fine.

MoodLens was created to make staying emotionally connected easier without requiring constant conversations.

Instead of long calls or complicated conversations, MoodLens encourages one small, meaningful signal every day.

A mood. A thought. A reminder that someone cares.

Whether you're away from your family, maintaining friendships across cities, or navigating a long-distance relationship, MoodLens helps you stay present in each other's lives.

## Features

### 1. Personalized Relationship Circles

MoodLens organizes relationships into three independent circles.

| Circle | Capacity | Purpose |
|---|---|---|
| Family | Up to 8 people | Stay connected with family members |
| Friends | Up to 5 people | Maintain friendships across distances |
| Partner | 1 person | Build emotional connection with your partner |

Users can activate one, two, or all three circles based on their needs.

Each circle has its own features and relationship tools.

### 2. Personalized Onboarding

A guided onboarding experience allows users to:

- Choose their relationship circles.
- Add people to each circle.
- Specify names and relationships.
- Add contact details.
- Select time zones.
- Customize their connection experience.

Users can start with one circle and expand later.

### 3. Daily Mood Check-ins

Share how you're feeling with the people who matter.

Features include:

- Daily mood selection.
- Optional personal notes.
- Circle-specific sharing.
- Mood history.
- Weekly warmth score.
- Mutual emotional check-ins.

The goal is to encourage consistent communication without making it feel like an obligation.

### 4. Invitations and Circle Management

Each relationship circle supports:

- Individual invitation links.
- Unique circle codes.
- Pending and connected states.
- Relationship information.
- Time zone preferences.

**Current limitation:** Full cross-account invitation acceptance is planned for a future update.

### 5. Shared Plans and Calendar

Turn conversations into meaningful experiences.

Users can:

- Create shared plans.
- Schedule activities.
- Browse plans in a monthly calendar.
- Edit plans.
- Mark plans as proposed or confirmed.
- Export calendar events as `.ics` files.

### 6. Circle-Specific Features

**Family — Daily Questions**

Encourage meaningful conversations through daily questions and prompts.

**Friends — Social Battery**

Communicate your social energy and availability.

**Partner — Move-in Countdown**

Track the days until an important relationship milestone.

### 7. Tone Bridge

A communication tool that helps users rewrite blunt or potentially harsh messages into gentler alternatives.

Designed to encourage thoughtful communication and reduce misunderstandings.

### 8. Golden Hour Finder

Different time zones can make communication difficult.

Golden Hour Finder helps identify overlapping waking hours between two locations.

This makes it easier to schedule conversations at mutually convenient times.

### 9. Authentication and User Accounts

The backend includes:

- User registration.
- Login authentication.
- Password hashing using `bcryptjs`.
- JWT-based sessions.
- Account management.
- User data storage.

A demo account option allows visitors to explore the application without registering.

### 10. Admin Dashboard

MoodLens includes an administrator interface for inspecting application activity.

Features include:

- User account overview.
- Signup and last-login information.
- Circle statistics.
- Mood check-in activity.
- Plans and connections.
- Individual user JSON views.
- JSON and CSV exports.

The administrator dashboard is protected by an `ADMIN_KEY`.

### 11. Responsive Interface and Dark Mode

MoodLens features:

- Responsive layouts.
- Dark mode.
- Custom branding.
- Smooth interactions.
- A modern relationship-focused interface.

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite 5, JavaScript |
| Styling | CSS |
| Backend | Node.js 22, Express 4 |
| Database | SQLite (`node:sqlite`) |
| Authentication | bcryptjs, JSON Web Tokens |
| Testing | Node.js Test Runner (`node:test`) |
| CI/CD | GitHub Actions |
| Frontend Hosting | Vercel |
| Backend Hosting | Render or Docker |
| Version Control | Git, GitHub |

## Project Architecture

MoodLens follows a frontend-backend architecture.

```text
              USER
               |
               v
       React + Vite Frontend
               |
               v
         API Requests
               |
               v
       Node.js + Express
               |
          +----+----+
          |         |
          v         v
     JWT Auth     SQLite
                  Database
```

The React frontend communicates with the Express backend through REST API endpoints.

When no backend is reachable, the application can fall back to browser-only storage for demo use.

## Project Structure

```text
moodlens/
|
|-- public/
|   |-- favicon.png
|
|-- src/
|   |-- components/
|   |   |-- Landing
|   |   |-- Auth
|   |   |-- Authed
|   |   |-- Onboarding
|   |   |-- Dashboard
|   |   |-- Plans
|   |   |-- People
|   |
|   |-- lib/
|   |   |-- store.js
|   |   |-- net.js
|   |
|   |-- assets/
|   |-- styles.css
|
|-- server/
|   |-- index.js
|   |-- schema.sql
|   |-- admin.html
|   |-- inspector.html
|
|-- tests/
|
|-- docs/
|   |-- ARCHITECTURE.md
|   |-- API.md
|   |-- banner.png
|   |-- brand/
|
|-- .github/
|   |-- workflows/
|
|-- .env.example
|-- .gitignore
|-- Dockerfile
|-- render.yaml
|-- package.json
|-- package-lock.json
|-- vite.config.js
|-- index.html
|-- README.md
```

## Getting Started

### Prerequisites

Install the following:

- Node.js 22.5 or newer.
- npm.
- Git.
- Visual Studio Code or another code editor.

The project uses Node's built-in SQLite module.

### Step 1 — Clone the Repository

```bash
git clone https://github.com/chahatuppal17/moodlens.git
cd moodlens
```

### Step 2 — Install Dependencies

```bash
npm install
```

### Step 3 — Configure Environment Variables

Create a `.env` file using `.env.example` as a reference.

Example:

```env
PORT=3001
ADMIN_KEY=your_secure_admin_key
JWT_SECRET=your_secure_jwt_secret
DB_PATH=./moodlens.db
```

Replace the example secrets with strong, unique values.

Never commit real secrets to GitHub.

### Step 4 — Build the Application

```bash
npm run build
```

### Step 5 — Start the Server

```bash
npm start
```

Open:

`http://localhost:3001`

### Development Mode

For development with hot reload, open two terminals.

**Terminal 1 — Backend**

```bash
npm run server
```

**Terminal 2 — Frontend**

```bash
npm run dev
```

Frontend:

`http://localhost:5173`

Backend:

`http://localhost:3001`

Vite proxies local API requests to the backend.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the Vite development server |
| `npm run server` | Starts the Express backend |
| `npm run build` | Builds the frontend for production |
| `npm start` | Starts the production server |
| `npm test` | Runs backend API tests |

## Environment Variables

| Variable | Description |
|---|---|
| `ADMIN_KEY` | Protects administrator access |
| `JWT_SECRET` | Signs authentication tokens |
| `DB_PATH` | SQLite database file location |
| `PORT` | Backend server port |
| `VITE_API_URL` | Frontend API base URL |

If `ADMIN_KEY` or `JWT_SECRET` is not provided, the backend generates local secrets.

For production deployments, configure your own secure values.

## Deployment

MoodLens supports frontend-only deployment as well as full-stack hosting.

### Frontend — Vercel

The React frontend can be deployed using Vercel.

1. Push the project to GitHub.
2. Sign in to Vercel.
3. Import the repository.
4. Select the Vite framework preset.
5. Configure the build settings.

| Setting | Value |
|---|---|
| Framework | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` |

Deploy the application.

Vercel automatically redeploys the frontend when new commits are pushed to the connected production branch.

### Backend — Render

The Express backend can be hosted on Render.

The repository includes a `render.yaml` deployment blueprint.

The backend requires:

- Node.js 22.
- Environment variables for authentication.
- A database file location.
- Persistent storage for production data.

### Connect Frontend and Backend

Configure the following environment variable in Vercel:

```env
VITE_API_URL=https://YOUR_BACKEND_URL
```

Replace the placeholder with the deployed backend URL.

Redeploy the frontend after changing the variable.

### Database Persistence

MoodLens currently uses SQLite.

SQLite data must be stored on persistent storage to survive container replacement and redeployment.

Render persistent disks require a paid plan.

Without persistent storage, the backend database may be reset.

### Docker Deployment

Build the Docker image:

```bash
docker build -t moodlens .
```

Run the application:

```bash
docker run -p 3001:3001 \
  -e ADMIN_KEY=your_admin_key \
  -e JWT_SECRET=your_jwt_secret \
  -v moodlens-data:/data \
  moodlens
```

The Docker volume preserves application data.

### Static Demo Mode

If the backend is unavailable, MoodLens supports a browser-only fallback mode.

This is useful for:

- Portfolio demonstrations.
- UI previews.
- Frontend testing.
- Exploring application features.

Browser-only data is not a substitute for shared, persistent backend storage.

## Testing

MoodLens includes API integration tests.

Run:

```bash
npm test
```

The tests start the backend using a temporary database and exercise API functionality.

GitHub Actions provides continuous integration for the project.

## Security

MoodLens handles personal information and relationship-related data.

Security measures include:

- bcrypt password hashing.
- JWT authentication.
- Administrator access protection.
- Environment-based secrets.
- HTTPS support through deployment platforms.

For public production deployment:

- Use strong authentication secrets.
- Protect administrative credentials.
- Configure appropriate CORS settings.
- Use persistent and appropriately secured database storage.
- Review privacy and data-retention requirements.
- Never commit `.env` files or secrets.

See [SECURITY.md](SECURITY.md) for additional information.

## Roadmap

### Completed

- [x] Responsive frontend
- [x] Relationship circles
- [x] Personalized onboarding
- [x] Daily mood check-ins
- [x] Circle invitations and codes
- [x] Mood history and warmth score
- [x] Shared plans and calendar
- [x] Calendar export
- [x] Tone Bridge
- [x] Golden Hour Finder
- [x] User authentication
- [x] SQLite backend
- [x] Administrator dashboard
- [x] API testing
- [x] GitHub Actions CI
- [x] Frontend deployment on Vercel

### Planned

- [ ] Full cross-account invitation acceptance
- [ ] Relational database schema
- [ ] Email verification
- [ ] Password reset
- [ ] Daily check-in reminders
- [ ] Voice mood check-ins
- [ ] Voting on shared plans
- [ ] Improved real-time synchronization
- [ ] Mobile application

## Contributing

Contributions, suggestions, and bug reports are welcome.

To contribute:

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Commit your changes.
5. Push your branch.
6. Open a pull request.

For more information, see [CONTRIBUTING.md](CONTRIBUTING.md).

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [API Reference](docs/API.md)
- [Security Policy](SECURITY.md)
- [Contributing Guidelines](CONTRIBUTING.md)

## Author

**Chahat**

B.Tech — Computer Science and Engineering (AI/ML)

Chitkara University

**GitHub:** [chahatuppal17](https://github.com/chahatuppal17)

## License

This project is licensed under the [MIT License](LICENSE).

---

<p align="center">
  <strong>MoodLens</strong>
</p>

<p align="center">
  Stay close, however far. 💜
</p>

<p align="center">
  Made with care, for the people who matter.
</p>
