# API reference

All bodies are JSON. User routes need `Authorization: Bearer <token>`. Admin routes need `x-admin-key: <ADMIN_KEY>`.

| Method | Route | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | none | Liveness check |
| POST | `/api/signup` | none | `{name,email,password}` → `{token,user}`. Password: 8+ chars and a number |
| POST | `/api/login` | none | `{email,password}` → `{token,user}`. Rate limited |
| GET | `/api/data` | user | Returns `{data}` (null for a new user) |
| PUT | `/api/data` | user | Saves `{data}` for the current user |
| PATCH | `/api/me` | user | `{name}` updates the display name |
| DELETE | `/api/account` | user | Deletes the account and all its data |
| GET | `/api/admin/users` | admin | Summary of every user |
| GET | `/api/admin/users/:id` | admin | One user with full data |
| GET | `/api/admin/export` | admin | Full JSON export |
| GET | `/api/admin/export.csv` | admin | CSV summary of users |

Errors return `{error: "message"}` with a suitable status (400, 401, 409, 429).
