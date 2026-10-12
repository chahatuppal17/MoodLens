# Security

MoodLens is a portfolio prototype that stores personal data (names, emails, check-ins). If you deploy it:

- Set strong, unique `ADMIN_KEY` and `JWT_SECRET` values and never commit them.
- Serve it over HTTPS only.
- Tell users what is stored and who can read it (the admin, via `/admin`).
- Passwords are hashed with bcrypt; sessions are signed JWTs valid for 30 days.

Found a vulnerability? Please open a private security advisory on GitHub rather than a public issue.
