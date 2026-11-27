# Todo App (React + Node.js + MongoDB + JWT)

Features: JWT auth, per-user todos (100 per account), created date/time on every task, live server status, and a seeded demo account.

```
todo-app/
├── backend/                       Express + Mongoose API
│   └── src/
│       ├── config/db.js           MongoDB connection
│       ├── models/                User.js, Todo.js
│       ├── controllers/           authController.js, todoController.js
│       ├── routes/                authRoutes.js, todoRoutes.js
│       ├── middleware/            authMiddleware.js (JWT), errorHandler.js
│       ├── config/limits.js       Per-account todo limit (100)
│       ├── utils/generateToken.js
│       ├── seeder.js              Demo account + sample data
│       └── server.js
└── frontend/                      React (Vite)
    └── src/
        ├── api/                   client.js (token + fetch), authApi.js, todoApi.js
        ├── context/AuthContext.jsx
        ├── hooks/                 useTodos.js, useServerStatus.js
        ├── pages/                 AuthPage.jsx, TodoPage.jsx
        ├── components/            ServerStatus, TodoForm, TodoList, TodoItem, FilterBar
        ├── App.jsx
        └── styles.css
```

## Setup
Requires Node.js 22.12+ and MongoDB (local or Atlas).

Dependencies are locked in each folder's `package-lock.json`; use `npm ci` for reproducible installs.
The backend development command uses Node's built-in file watcher.
Run `npm test` in `backend/` for regression checks and `npm run build` in `frontend/` to verify the production build.

**Backend**
```bash
cd backend
npm install
# edit .env: set MONGO_URI and a long random JWT_SECRET
npm run seed       # creates the demo account with sample tasks
npm run dev        # http://localhost:5000
```

**Frontend** (new terminal)
```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

Generate a strong secret with:
`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

## API

| Method | Endpoint            | Auth | Description                           |
|--------|---------------------|------|---------------------------------------|
| GET    | /api/health         | no   | Server + database status              |
| POST   | /api/auth/register  | no   | `{ name, email, password }` -> token  |
| POST   | /api/auth/login     | no   | `{ email, password }` -> token        |
| GET    | /api/auth/me        | yes  | Current user                          |
| GET    | /api/todos          | yes  | List your todos                       |
| POST   | /api/todos          | yes  | `{ title }`                           |
| PUT    | /api/todos/:id      | yes  | `{ title?, completed? }`              |
| DELETE | /api/todos/:id      | yes  | Delete a todo                         |

Protected routes expect `Authorization: Bearer <token>`.

## Server status indicator
The frontend polls `/api/health` every 10 seconds and shows:
- green: server connected (API and MongoDB both up)
- amber: server up but database disconnected
- red: server unreachable

## Demo account
`npm run seed` (in `backend/`) creates a demo user with 12 sample tasks and varied creation times.
Running it again resets that account to its original data.

| Field    | Value              |
|----------|--------------------|
| Email    | demo@example.com   |
| Password | Demo@1234          |

Change them with `DEMO_EMAIL` / `DEMO_PASSWORD` in `backend/.env`, and mirror the change in
`VITE_DEMO_EMAIL` / `VITE_DEMO_PASSWORD` in `frontend/.env` so the login screen shows the right values.
The login screen has a "Use demo account" button that signs in with them.

## Task limit
Each account can hold 100 tasks. The API returns `403` when you try to add more, and the UI shows
`N / 100 tasks used` and disables the form at the limit. The number lives in
`backend/src/config/limits.js` and `frontend/src/config.js` (keep both in sync).
