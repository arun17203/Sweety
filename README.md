# Sweety – Blood Glucose Tracker

## 1. Project Overview

**Sweety** is a full-stack blood glucose tracking web application built with React, Node.js, Express.js, PostgreSQL, and Prisma ORM. It enables a diabetes patient to securely register, log in, record up to four daily blood glucose readings across fixed meal-time slots, edit or delete past entries, and inspect Daily, Month-to-Date, and Previous-Month summary reports.

### How the Major Parts Communicate

1. **React Frontend (`client/`)**: Renders the user interface, validates form inputs for quick feedback, attaches the user's JWT in the `Authorization: Bearer <token>` header, and sends HTTP requests via Vite's `/api` proxy to the Express server.
2. **Express REST API (`server/`)**: Receives `/api/*` requests, authenticates protected routes using JWT middleware, validates payloads, enforces business rules inside database transactions, and returns structured JSON responses.
3. **PostgreSQL + Prisma ORM**: Stores `User` and `Reading` records in relational tables, enforces uniqueness (`User.email`, `(userId, date, slot)`), and executes date-range queries for reports.

---

## 2. Problem Statement

Patients managing diabetes need a straightforward way to track their blood glucose readings across the day (fasting and post-meal slots) without exceeding daily limits or mixing data between accounts. At the same time, they need clear summaries—such as highest, lowest, and average readings—for today, the current month to date, and the previous calendar month. Sweety solves this with strict server-side validation, clean relational data modeling, and a distraction-free healthcare dashboard.

---

## 3. Features

- **User Registration & Login**: Account creation and login with `bcrypt` password hashing and JWT session tokens.
- **User Isolation**: Authenticated users can only view, create, edit, and delete their own readings.
- **Blood Glucose CRUD**: Add, view, edit, and delete readings (`Date`, `Time Slot`, `Value in mg/dl`) with delete confirmation.
- **Strict Validation (Frontend + Backend)**: Enforces required values, integer bounds (`40`–`600` mg/dl), no future dates, one reading per slot per day, and a maximum of 4 readings per day (including concurrency protection).
- **Automated Summary Reports**:
  - **Daily Report**: Highest, lowest, average (1 decimal place), count, and slot-by-slot reading list for a selected date.
  - **Month-to-Date Report**: Summary statistics from the 1st of the selected month through the selected date.
  - **Previous-Month Report**: Summary statistics for the entire previous calendar month (handling year transitions and leap years).

---

## 4. Technology Stack

| Layer | Technology | Purpose |
| --- | --- | --- |
| Frontend | **React 19** | Component-based UI for auth pages, dashboard, readings table, and reports |
| Frontend | **Vite** | Fast development server, `/api` proxy, and production bundler |
| Frontend | **React Router** | Client-side routing and protected route guards |
| Frontend | **CSS** | Clean, responsive light healthcare dashboard styling without extra UI libraries |
| Backend | **Node.js (ES Modules)** | JavaScript runtime for the REST API server |
| Backend | **Express.js** | HTTP routing, JSON parsing, CORS, and centralized error handling |
| Database | **PostgreSQL** | Relational database storing users and dated blood glucose readings |
| Database | **Prisma ORM** | Schema definition, SQL migrations, type-safe queries, and transactions |
| Security | **bcrypt** | One-way salted password hashing and password comparison |
| Security | **jsonwebtoken (JWT)** | Stateless bearer token generation and verification |
| Testing | **Jest & Supertest** | Automated integration tests against an isolated PostgreSQL test database |

---

## 5. Architecture Diagram

```mermaid
flowchart LR
    Browser["React + Vite Client (localhost:5173)"] -->|HTTP JSON + Bearer JWT| API["Express.js REST API (localhost:5000)"]
    API --> AuthMW["JWT Auth Middleware"]
    AuthMW --> Controllers["Controllers (Auth / Readings / Reports)"]
    Controllers --> Services["Business Logic & Validation Services"]
    Services --> Prisma["Prisma ORM Client"]
    Prisma --> DB[("PostgreSQL Database")]
```

---

## 6. Project Folder Structure

```text
Sweety-Blood Glucose Tracker/
├── .gitignore
├── README.md
├── client/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js                # Vite config with /api proxy to localhost:5000
│   └── src/
│       ├── main.jsx                  # React entry point with BrowserRouter
│       ├── App.jsx                   # Route definitions and ProtectedRoute guards
│       ├── index.css                 # Light healthcare theme styles
│       ├── api/
│       │   ├── client.js             # Shared fetch wrapper attaching Bearer JWT
│       │   ├── authApi.js            # Auth API calls
│       │   ├── readingsApi.js        # Readings CRUD API calls
│       │   └── reportsApi.js         # Daily, MTD, and monthly report API calls
│       ├── components/
│       │   ├── ConfirmModal.jsx      # Delete confirmation dialog
│       │   ├── Layout.jsx            # Shared authenticated page shell
│       │   ├── Navbar.jsx            # Top navigation bar and logout button
│       │   ├── ProtectedRoute.jsx    # Redirects unauthenticated visitors to /login
│       │   ├── ReadingForm.jsx       # Add/Edit form with client-side validation
│       │   ├── ReadingsTable.jsx     # Readings table with Edit and Delete actions
│       │   └── StatCard.jsx          # Reusable metric summary card
│       ├── context/
│       │   └── AuthContext.jsx       # Auth state, session check (/auth/me), login/logout
│       ├── pages/
│       │   ├── DashboardPage.jsx     # Welcome banner and today's glucose overview
│       │   ├── LoginPage.jsx         # Login form
│       │   ├── ReadingsPage.jsx      # Reading management page
│       │   ├── RegisterPage.jsx      # Registration form
│       │   └── ReportsPage.jsx       # Date selector and 3 report tabs
│       └── utils/
│           ├── constants.js          # Allowed slots and date formatting helpers
│           └── validation.js         # Client-side reading form validation
└── server/
    ├── .env.example                  # Documented environment variables template
    ├── jest.config.js                # Jest configuration for ES modules
    ├── package.json                  # Server scripts and dependencies
    ├── prisma/
    │   ├── schema.prisma             # User and Reading Prisma models
    │   ├── seed.js                   # Idempotent demo user and sample readings seeder
    │   └── migrations/               # Versioned PostgreSQL SQL migrations
    ├── scripts/
    │   └── run-tests.js              # Cross-platform test runner setting NODE_ENV=test
    ├── src/
    │   ├── app.js                    # Express app setup, CORS, routes, error middleware
    │   ├── server.js                 # HTTP server startup and graceful shutdown
    │   ├── config/
    │   │   ├── env.js                # Loads .env or .env.test based on NODE_ENV
    │   │   └── prisma.js             # Shared PrismaClient instance
    │   ├── controllers/
    │   │   ├── authController.js     # HTTP handlers for register, login, logout, me
    │   │   ├── readingsController.js # HTTP handlers for readings CRUD
    │   │   └── reportsController.js  # HTTP handlers for daily, MTD, monthly reports
    │   ├── middleware/
    │   │   ├── authMiddleware.js     # Verifies JWT and attaches req.user
    │   │   └── errorMiddleware.js    # 404 and centralized error formatting
    │   ├── routes/
    │   │   ├── authRoutes.js         # /api/auth/* routes
    │   │   ├── readingsRoutes.js     # /api/readings/* routes (protected)
    │   │   └── reportsRoutes.js      # /api/reports/* routes (protected)
    │   ├── services/
    │   │   ├── authService.js        # Registration, bcrypt hashing, login, JWT creation
    │   │   ├── readingsService.js    # Transactional CRUD, concurrency locking, ownership checks
    │   │   └── reportsService.js     # Summary calculations and date-range queries
    │   └── utils/
    │       ├── appError.js           # Custom operational error class with HTTP status code
    │       ├── dateUtils.js          # Timezone-safe YYYY-MM-DD and calendar range helpers
    │       └── validation.js         # Input validation rules and exact error messages
    └── tests/
        ├── setup.js                  # Database cleanup and date offset helpers
        ├── auth.test.js              # Auth & authorization tests
        ├── readings.test.js          # CRUD, validation, concurrency, ownership tests
        └── reports.test.js           # Summary math, boundaries, year-change, leap-year tests
```

---

## 7. Database Schema and Relationships

Sweety uses PostgreSQL with two relational models defined in `server/prisma/schema.prisma`:

### `User` Model

Stores registered patient accounts.

- `id` (`Int`, Primary Key, auto-increment)
- `name` (`String`)
- `email` (`String`, Unique)
- `passwordHash` (`String`, bcrypt hash—plain passwords are never stored)
- `createdAt` (`DateTime`, default `now()`)
- `readings` (`Reading[]`, one-to-many relation)

### `Reading` Model

Stores individual blood glucose measurements belonging to a specific user.

- `id` (`Int`, Primary Key, auto-increment)
- `userId` (`Int`, Foreign Key referencing `User.id` with `onDelete: Cascade`)
- `date` (`DateTime` mapped to PostgreSQL `@db.Date` — pure calendar date without timezone drift)
- `slot` (`String` — one of the 4 allowed meal slots)
- `value` (`Int` — whole-number glucose reading in mg/dl)
- `createdAt` (`DateTime`, default `now()`)
- `updatedAt` (`DateTime`, auto-updated)

### Relationship & Constraints

- **One-to-Many**: One `User` can have many `Reading` records; every `Reading` belongs to one `User`.
- **`@@unique([userId, date, slot])`**: Prevents duplicate readings for the same user, date, and slot at the database level.
- **`@@index([userId, date])`**: Speeds up daily, month-to-date, and monthly range queries per user.

---

## 8. Authentication and Authorization

### Authentication (Who the user is)

- **Registration (`POST /api/auth/register`)**: Validates `name`, `email` format, and `password` (minimum 6 characters). Checks if `email` is already registered (`409` if duplicate). Hashes the password with `bcrypt` (10 salt rounds), stores only `passwordHash`, creates the `User` row, and signs a 7-day JWT containing `{ userId }`.
- **Login (`POST /api/auth/login`)**: Looks up the user by normalized email, compares the submitted password against `passwordHash` using `bcrypt.compare`, and returns a signed JWT plus sanitized user details (never `passwordHash`). Invalid credentials return `401 Unauthorized`.
- **Frontend Session Handling**: Only the JWT token is stored in `localStorage` (`sweety_auth_token`). Passwords are never saved in `localStorage` or API responses. On page reload, `AuthContext` calls `GET /api/auth/me` to restore the active user.

### Authorization (What the user is allowed to access)

- Every private endpoint (`/api/auth/me`, `/api/readings/*`, `/api/reports/*`) runs through `authenticate` middleware (`server/src/middleware/authMiddleware.js`).
- The middleware verifies the `Authorization: Bearer <token>` header using `JWT_SECRET` and attaches the authenticated user from the database onto `req.user`.
- The backend **never trusts a `userId` from the request body or query string**—all queries and mutations scope strictly to `req.user.id`.
- On `PUT /api/readings/:id` and `DELETE /api/readings/:id`, the service verifies `existing.userId === req.user.id` and returns `403 Forbidden` if another user attempts access.

---

## 9. Validation Rules

All validation rules are enforced on the backend (so direct API callers cannot bypass them) and mirrored on the frontend for instant feedback:

| Rule | Exact Error Message | HTTP Status |
| --- | --- | --- |
| Value is required | `"Please enter a glucose value."` | `400 Bad Request` |
| Value must be a whole number between 40 and 600 | `"Value must be between 40 and 600 mg/dl."` | `400 Bad Request` |
| Only one reading per slot per day | `"You already have an <slot> reading for this date."` (e.g., `"You already have an After lunch reading for this date."`) | `409 Conflict` |
| Maximum 4 readings per day | `"You can add only 4 readings per day."` | `400 Bad Request` |
| Date cannot be in the future | `"Date cannot be in the future."` | `400 Bad Request` |

Allowed slots:
1. `Morning (fasting)`
2. `After breakfast`
3. `After lunch`
4. `After dinner`

### Concurrency and Editing Safeguards

- When creating or updating a reading, `readingsService.js` wraps the check-and-write inside `prisma.$transaction` and locks the user's row (`SELECT id FROM "User" WHERE id = $userId FOR UPDATE`). This serializes simultaneous requests from the same user so two concurrent requests cannot push a day past 4 readings.
- When updating a reading (`PUT /api/readings/:id`), the existing reading's own `id` is excluded (`id: { not: readingId }`) when counting readings on that date so it never counts as a 5th reading.

---

## 10. Application Flows Explained

- **Register**: User submits name, email, and password -> frontend calls `POST /api/auth/register` -> backend validates fields, hashes password with `bcrypt`, saves `User`, returns JWT + user -> frontend saves token and navigates to `/dashboard`.
- **Log In**: User submits email and password -> backend verifies password hash -> returns JWT + user -> frontend stores JWT and loads `/dashboard`.
- **Add a Reading**: User selects date, slot, and glucose value -> frontend validates -> `POST /api/readings` validates date/slot/integer -> transaction locks user row, checks 4-per-day limit and duplicate slot, inserts `Reading` -> table refreshes.
- **Edit a Reading**: User clicks **Edit** -> form pre-fills with existing reading -> `PUT /api/readings/:id` checks ownership (`403` if different user), validates input, checks conflicts excluding the edited ID -> updates row.
- **View a Report**: User opens **Reports** and picks a date -> frontend requests `/api/reports/daily`, `/api/reports/month-to-date`, and `/api/reports/monthly` -> backend parses `YYYY-MM-DD` safely in UTC for PostgreSQL `DATE` comparisons and returns `highest`, `lowest`, `average` (rounded to 1 decimal), and `count` (plus ordered `readings` for Daily).

---

## 11. API Endpoint Documentation

All private endpoints require `Authorization: Bearer <jwt_token>`.

### Health Check
- `GET /api/health` — Returns `{ success: true, message: "Sweety API is running." }`.

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Body: `{ name, email, password }` -> `201 Created` with `{ user, token }`.
- `POST /api/auth/login` — Body: `{ email, password }` -> `200 OK` with `{ user, token }`.
- `POST /api/auth/logout` — `200 OK` confirmation (client clears stored JWT).
- `GET /api/auth/me` *(Protected)* — Returns `{ user }` for the authenticated user.

### Readings (`/api/readings`) *(Protected)*
- `GET /api/readings` — Optional `?date=YYYY-MM-DD`. Returns user's readings ordered newest date first and by meal-slot order.
- `POST /api/readings` — Body: `{ date, slot, value }` -> `201 Created` with `{ reading }`.
- `PUT /api/readings/:id` — Body: `{ date, slot, value }` -> `200 OK` with `{ reading }`.
- `DELETE /api/readings/:id` — `200 OK` deletion confirmation.

### Reports (`/api/reports`) *(Protected)*
- `GET /api/reports/daily?date=YYYY-MM-DD` — Returns `{ date, highest, lowest, average, count, readings }`.
- `GET /api/reports/month-to-date?date=YYYY-MM-DD` — Returns `{ startDate, endDate, highest, lowest, average, count }`.
- `GET /api/reports/monthly?date=YYYY-MM-DD` — Returns `{ startDate, endDate, highest, lowest, average, count }`.

*(If `date` query parameter is omitted, the server defaults to today's local date.)*

---

## 12. Report Calculation Logic

- **Daily**: Filters `Reading` rows where `userId = req.user.id` and `date = selectedDate`. Orders readings by slot (`Morning (fasting)` -> `After breakfast` -> `After lunch` -> `After dinner`).
- **Month-to-Date**: Filters rows where `date` is between `YYYY-MM-01` and `selectedDate` (inclusive).
- **Previous Month**: Computes `(prevYear, prevMonth)` where January (`01`) wraps to December (`12`) of `year - 1`. Calculates the exact last day of that month using `new Date(Date.UTC(prevYear, prevMonth, 0)).getUTCDate()`, automatically handling 28/29/30/31-day months and leap years (e.g., Feb 2024 has 29 days; Feb 2025 has 28 days).
- **Statistics**:
  - `count`: Total matching readings (`0` when empty).
  - `highest` / `lowest`: Max/min integer `value` (`null` when empty).
  - `average`: `Math.round((sum / count) * 10) / 10` (`null` when empty).
- **Timezone Safety**: Dates are exchanged as `YYYY-MM-DD` strings, parsed via `Date.UTC(year, month - 1, day)` to match Prisma's `@db.Date` representation, and formatted back using `.toISOString().slice(0, 10)` so local timezone offsets never shift dates by a day.

---

## 13. Error Handling

- Operational errors throw `AppError(message, statusCode)`.
- `server/src/middleware/errorMiddleware.js` catches all errors via Express `next(error)` and returns consistent JSON:
  ```json
  {
    "success": false,
    "message": "Clear user-friendly message"
  }
  ```
- Prisma unique constraint (`P2002`), missing record (`P2025`), malformed JSON, and unexpected `500` errors are sanitized so internal database errors and stack traces are never exposed to the client.

---

## 14. Prerequisites

- **Node.js** v18+ (tested with Node.js v24.21.0 and npm 11.19.0)
- **PostgreSQL** 14+ (tested with PostgreSQL 16.16)
- **Git**

---

## 15. Installation Instructions (Windows)

Open PowerShell in the project root folder (`Sweety-Blood Glucose Tracker`):

```powershell
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ..\client
npm install
```

---

## 16. PostgreSQL Database Setup (Windows)

Ensure PostgreSQL is running on `localhost:5432`. If you installed PostgreSQL binaries in `%USERPROFILE%\pgsql` with data directory `%USERPROFILE%\pgdata`, start it with:

```powershell
pg_ctl -D "$env:USERPROFILE\pgdata" -l "$env:USERPROFILE\pgdata\postgresql.log" start
```

Create both the development database (`sweety_db`) and the isolated test database (`sweety_test_db`):

```powershell
createdb -U postgres sweety_db
createdb -U postgres sweety_test_db
```

Or using `psql`:

```powershell
psql -U postgres -c "CREATE DATABASE sweety_db;"
psql -U postgres -c "CREATE DATABASE sweety_test_db;"
```

---

## 17. Environment Variable Configuration

Copy `server/.env.example` to `server/.env`:

```powershell
cd server
Copy-Item .env.example .env
```

Edit `server/.env` with your PostgreSQL credentials and a secret key:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/sweety_db?schema=public"
JWT_SECRET="replace-with-a-strong-secret-key"
PORT=5000
CLIENT_URL="http://localhost:5173"
NODE_ENV="development"
```

For automated tests, create `server/.env.test` pointing to the isolated test database:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/sweety_test_db?schema=public"
JWT_SECRET="sweety_test_jwt_secret"
PORT=5001
CLIENT_URL="http://localhost:5173"
NODE_ENV="test"
```

> **Note:** Real `.env` and `.env.test` files are excluded in `.gitignore` and must never be committed.

---

## 18. Prisma Migration Instructions

From the `server` directory:

```powershell
# Generate Prisma Client
npm run prisma:generate

# Apply database migrations to sweety_db
npm run prisma:migrate
```

To apply existing migrations to `sweety_test_db` before running tests:

```powershell
$env:DATABASE_URL="postgresql://postgres:postgres@localhost:5432/sweety_test_db?schema=public"
npm run prisma:deploy
Remove-Item Env:DATABASE_URL
```

---

## 19. Backend Startup Instructions

From the `server` directory:

```powershell
# Development mode (auto-restarts on file changes)
npm run dev

# Or standard production start
npm start
```

The API server runs at `http://localhost:5000`.

---

## 20. Frontend Startup Instructions

In a second terminal, from the `client` directory:

```powershell
npm run dev
```

The React application runs at `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

To build for production:

```powershell
npm run build
```

---

## 21. Seed Script Instructions

From the `server` directory, run:

```powershell
npm run seed
```

`server/prisma/seed.js` hashes the demo password with `bcrypt` and uses Prisma `upsert` so it is safe to run multiple times without creating duplicate records.

---

## 22. Demo Login Credentials

- **Email**: `demo@sweety.app`
- **Password**: `DemoPass123!`

*(Sample data contains fictional blood glucose readings only—no personal information.)*

---

## 23. Automated Testing Instructions

Backend tests use **Jest** and **Supertest** against the isolated `sweety_test_db` database (`server/scripts/run-tests.js` automatically sets `NODE_ENV=test` so `.env.test` is loaded and real user data is never touched).

From the `server` directory:

```powershell
npm test
```

Verified test coverage across 3 test suites (18 tests):
- `tests/auth.test.js`: registration, duplicate email rejection, login, invalid password rejection, unauthenticated access protection.
- `tests/readings.test.js`: creation, missing value, `< 40` / `> 600` bounds, decimal rejection, future date rejection, duplicate slot error message, max 4 readings/day limit, editing on a full 4-reading day, concurrent request safety, deletion, and cross-user authorization (`403`).
- `tests/reports.test.js`: empty reports, single & multiple readings, 1-decimal average calculation, month-to-date and previous-month boundaries, year rollover (`Jan -> Dec`), and leap years (`2024-02-29` vs `2025-02-28`).

---

## 24. Example API Requests and Responses

### Register (`POST /api/auth/register`)

Request:
```json
{
  "name": "Arun Kumar",
  "email": "arun@example.com",
  "password": "Password123"
}
```

Response (`201 Created`):
```json
{
  "success": true,
  "message": "Account created successfully.",
  "data": {
    "user": {
      "id": 1,
      "name": "Arun Kumar",
      "email": "arun@example.com",
      "createdAt": "2026-11-30T09:00:00.000Z"
    },
    "token": "<jwt-token>"
  }
}
```

### Add Reading (`POST /api/readings`)

Request:
```json
{
  "date": "2026-10-15",
  "slot": "After lunch",
  "value": 145
}
```

Response (`201 Created`):
```json
{
  "success": true,
  "message": "Reading added successfully.",
  "data": {
    "reading": {
      "id": 4,
      "userId": 1,
      "date": "2026-10-15",
      "slot": "After lunch",
      "value": 145,
      "createdAt": "2026-11-30T09:05:00.000Z",
      "updatedAt": "2026-11-30T09:05:00.000Z"
    }
  }
}
```

### Duplicate Slot Validation Error (`409 Conflict`)

```json
{
  "success": false,
  "message": "You already have an After lunch reading for this date."
}
```

### Daily Report (`GET /api/reports/daily?date=2026-10-15`)

Response (`200 OK`):
```json
{
  "success": true,
  "data": {
    "date": "2026-10-15",
    "highest": 160,
    "lowest": 95,
    "average": 132.3,
    "count": 3,
    "readings": [
      { "id": 1, "date": "2026-10-15", "slot": "Morning (fasting)", "value": 95 },
      { "id": 2, "date": "2026-10-15", "slot": "After breakfast", "value": 142 },
      { "id": 3, "date": "2026-10-15", "slot": "After lunch", "value": 160 }
    ]
  }
}
```

---

## 25. Assumptions Made

- **Single Patient Role**: Every user account represents a single patient managing their own readings.
- **Fixed Meal Slots**: Slot names are standardized to the 4 strings defined in the assignment (`Morning (fasting)`, `After breakfast`, `After lunch`, `After dinner`).
- **Date Precision & Local Today Check**: Dates are stored without timestamps in a PostgreSQL `DATE` column (`YYYY-MM-DD`). Future-date validation compares against the server's local calendar date.
- **JWT in `localStorage`**: The JWT is stored in `localStorage` for simplicity in a single-page React + Vite app; passwords are never stored client-side.

---

## 26. Known Limitations

- If the user's browser timezone differs significantly from the server's timezone near midnight, "today's date" validation could differ by one day.
- Readings list on `/readings` currently loads all readings for the user at once without pagination.
- Automated tests cover the backend API (Jest + Supertest); frontend component tests are not yet added.

---

## 27. Improvements Possible With More Time

- Add pagination (`?page=1&limit=20`) and date-range filtering on `GET /api/readings`.
- Add frontend unit/component tests using Vitest and React Testing Library.
- Add interactive trend charts for monthly glucose patterns.
- Move JWT storage to `HttpOnly` cookies with CSRF protection for enhanced XSS resistance.
- Add `docker-compose.yml` to spin up PostgreSQL, backend, and frontend together.

---

## 28. Deployment Instructions

1. Provision a managed PostgreSQL database (e.g., Render PostgreSQL, Railway, Supabase, or Neon).
2. Deploy `server/` to a Node.js host (Render / Railway / Fly.io):
   - Set environment variables: `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL` (your deployed frontend URL), `NODE_ENV=production`, `PORT`.
   - Build command: `npm install && npm run prisma:generate`
   - Start command: `npm run prisma:deploy && npm start`
3. Deploy `client/` to a static host (Vercel / Netlify):
   - Set build command `npm run build` and output directory `dist`.
   - Configure API URL rewrites or `VITE_API_URL` if hosted on a separate origin from the backend.

---

## 29. GitHub Submission Guide

Follow these steps to create a clean commit history and push to a public GitHub repository:

```powershell
# 1. Initialize Git repository
git init

# 2. Verify .env files are ignored
git status

# 3. Create logical commits
git add .gitignore server/package.json client/package.json server/.env.example
git commit -m "chore: initialize project structure and environment template"

git add server/prisma
git commit -m "feat(db): add Prisma schema, initial migration, and seed script"

git add server/src server/scripts server/jest.config.js server/tests
git commit -m "feat(server): implement auth, readings CRUD, validation, reports, and tests"

git add client
git commit -m "feat(client): build React pages, components, and healthcare UI"

git add README.md
git commit -m "docs: add complete project README and setup guide"

# 4. Create a public repository on GitHub (via GitHub UI or gh CLI) and push
git branch -M main
git remote add origin https://github.com/<your-username>/sweety-blood-glucose-tracker.git
git push -u origin main
```

---

## 30. Screenshots

*Run the application locally (`http://localhost:5173`) and capture screenshots of the Login, Dashboard, Readings, and Reports pages before submitting your assignment.*
