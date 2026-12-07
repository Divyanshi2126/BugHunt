# BugHunt — Debugging Intelligence Platform

MERN MVC starter with separate routes/controllers, JWT authentication, MongoDB question bank, attempt tracking, analytics, leaderboard, admin question management, and Judge0-based sandboxed code evaluation.

## Requirements
- Node.js 18+
- MongoDB local or Atlas URI
- Judge0 CE API endpoint (recommended for code execution). Never run submitted code with `eval` or directly on the app server.

## Setup
1. Create `backend/.env` from `backend/.env.example` and set `MONGO_URI`, `JWT_SECRET`, and optionally Judge0 values.
2. In a terminal: `cd backend && npm install && npm run seed && npm run dev`
3. In another terminal: `cd frontend && npm install && npm run dev`
4. Open the Vite URL, usually http://localhost:5173.

The API runs on port 5000. Without Judge0 configured, the UI/auth/question bank still work, but code submissions return a clear configuration error rather than pretending to execute code.

## Admin
Register a user, then set that user's `role` to `admin` in MongoDB Compass (Users collection) to access admin question creation. Do not expose admin registration publicly.

## Architecture
`models/` schemas; `controllers/` request handlers; `routes/` endpoint maps; `middleware/` auth, roles, and errors; `services/` question selection, scoring, and Judge0 integration.

## MVP routes
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/questions`, `GET /api/questions/next`, `POST /api/questions` (admin), `GET /api/questions/:id`
- `POST /api/attempts/start`, `GET /api/attempts/current`, `GET /api/attempts/history`
- `POST /api/submissions`
- `GET /api/analytics`, `GET /api/leaderboard`, `GET /api/health`

## Security notes
- Keep `.env` private; never put secrets in frontend variables.
- Configure Judge0 with resource limits and a trusted hosted deployment.
- This is an educational starter. Before public deployment add rate limiting, email verification/password reset, robust Judge0 timeout/polling, audit logs, and security review.
- Browser tab/fullscreen warnings are deterrents only, not complete anti-cheating protection.
