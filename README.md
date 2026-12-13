# VakilConnect

**Direct legal consultations with Bar-verified advocates across India.**

[![Stack: MERN](https://img.shields.io/badge/Stack-MERN-132238)](#tech-stack)
[![Backend: Node.js & Express](https://img.shields.io/badge/Node.js-Express-166534)](#tech-stack)
[![Frontend: React & Vite](https://img.shields.io/badge/React-Vite%20%2B%20Tailwind-223148)](#tech-stack)
[![Database: MongoDB](https://img.shields.io/badge/Database-MongoDB%20%2B%20Mongoose-C29B47)](#tech-stack)
[![License: MIT](https://img.shields.io/badge/License-MIT-795905)](#license)

---

## Live Demo

- **Frontend App:** [https://vakilconnect.vercel.app](https://vakilconnect.vercel.app)
- **Backend API:** [https://vakilconnect-api.vercel.app/api/health](https://vakilconnect-api.vercel.app/api/health)

---

## Overview

### The Problem
Finding an advocate in India often relies on word of mouth or opaque directories filled with star ratings and paid "top lawyer" rankings. Clients struggle to verify Bar Council enrolment credentials, understand court experience, or book a preliminary consultation time without back-and-forth phone calls.

### The Solution
**VakilConnect** connects clients with Bar-verified advocates through an authoritative, editorial interface. Clients can filter advocates by practice area, city, spoken languages, and courtroom experience, inspect verified Bar Council enrolment numbers, and book 30-minute consultation slots directly—while advocates and verification administrators manage requests and credentials inside dedicated role-protected workspaces.

> **Disclaimer:** *Demo project. Not legal advice.* No star ratings, numerical review scores, or "top lawyer" rankings are displayed anywhere on the platform.

---

## Features

### For Clients
- **Search & Multi-Faceted Filtering:** Debounced text search plus filters for practice area, city, spoken language, and years of experience with server-side pagination.
- **Verified Advocate Profiles:** View Bar Council enrolment numbers, biography, courts practiced in, languages, and career timelines.
- **Slot-Based Consultation Booking:** Pick a date and available IST time slot (with double-booking prevention enforced at the database level).
- **Client Dashboard (`/client/dashboard`) & My Bookings (`/client/bookings`):** Track confirmed and pending requests, reschedule slots, cancel pending requests, or review past consultations.

### For Lawyers (Advocates)
- **Role-Based Registration:** Self-register as an advocate (`I am a Lawyer`), automatically provisioning a pending advocate profile for verification.
- **Advocate Workspace (`/lawyer/dashboard`):** View incoming consultation requests and accept or decline bookings.
- **Profile Editor (`/lawyer/profile`):** Update city of practice, courts practiced in, languages spoken, and biography.
- **Weekly Availability Editor (`/lawyer/availability`):** Toggle recurring consultation days and hours.

### For Admin
- **Verification Queue (`/admin/dashboard`):** Review advocate submissions, inspect Bar Council enrolment numbers and State Bar Councils, and verify, reject, or reset advocate verification status.

---

## Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 19, Vite, React Router v7 | Single-page application with `React.lazy` code-split role routes |
| **Styling** | Tailwind CSS v3, `@tailwindcss/forms` | Editorial design tokens (`Alegreya`, `Lato`, `Source Code Pro`) |
| **HTTP Client** | Axios (`withCredentials: true`) | Cookie-backed API calls and centralized `401` session handling |
| **Backend** | Node.js, Express 4 | REST API, RBAC middleware, security headers, rate limiting |
| **Database** | MongoDB, Mongoose 9 | Indexed schemas, connection pooling (`maxPoolSize: 50`), unique slot locks |
| **Auth & Validation** | JWT (`jsonwebtoken`), native `bcrypt`, `zod` | `httpOnly` cookie sessions, cost-12 password hashing, strict schema validation |
| **Security & Perf** | `helmet`, `express-rate-limit`, `express-mongo-sanitize`, `hpp`, `compression` | Header hardening, brute-force protection, NoSQL injection & HPP defense, gzip |

---

## Architecture

### Folder Structure

```text
vakilconnect/
├── .gitignore
├── README.md
├── client/                          # React + Vite frontend
│   ├── .env.example
│   ├── .env.production              # Uses relative /api base URL in production builds
│   ├── vercel.json                  # /api proxy rewrite + SPA /index.html fallback
│   ├── index.html
│   ├── tailwind.config.js
│   ├── public/images/               # Editorial & advocate portrait assets
│   └── src/
│       ├── components/              # Header (role-aware), Footer, Layout, Badge, LawyerCard, ProtectedRoute, RoleRoute
│       ├── pages/                   # Landing, SearchResults, LawyerProfile, Login, Register, Client/Lawyer/Admin Dashboards, 404
│       └── services/                # Axios instance (api.js), AuthContext, date/filter helpers
└── server/                          # Node.js + Express + MongoDB backend
    ├── .env.example
    ├── api/index.js                 # Vercel serverless entrypoint exporting Express app
    ├── app.js                       # Express app, Helmet, CORS allowlist, sanitizers, rate limits, Cron route
    ├── index.js                     # Local development entrypoint (app.listen + background timer)
    ├── vercel.json                  # Rewrites all requests to /api and schedules /api/cron/expire-bookings
    ├── config/db.js                 # Cached Mongoose connection (serverless + local pool) & index verifier
    ├── controllers/                 # authController, lawyerController, bookingController, workspaceController
    ├── middleware/                  # protect, authorizeRoles, validateBody, validateObjectId, rate limiters
    ├── models/                      # User, LawyerProfile, Availability, Booking (uniq_active_lawyer_slot)
    ├── routes/                      # authRoutes, lawyerRoutes, bookingRoutes, dashboardRoutes
    ├── scripts/                     # seed.js (opt-in demo + env admin), seedAdmin.js, loadtest.js, testBookingConcurrency.js
    └── validation/                  # Zod input schemas
```

### Role-Based Login & Redirect Flow

1. **Session Restoration:** On app mount, `AuthContext` calls `GET /api/auth/me` with `withCredentials: true`. `ProtectedRoute` and `RoleRoute` wait for `loading` to complete before evaluating redirects, preventing flash or redirect loops on refresh.
2. **Authentication:** Submitting `/login` or `/register` authenticates against Express, which sets an `httpOnly`, `sameSite` JWT cookie (`vakilconnect_token`) and returns the sanitized user object (`id`, `name`, `email`, `role`).
3. **Role Redirects:**
   - `client` → `/client/dashboard`
   - `lawyer` → `/lawyer/dashboard`
   - `admin` → `/admin/dashboard`
4. **Cross-Role & Guest Protection:**
   - Guests hitting `/client/*`, `/lawyer/*`, or `/admin/*` are sent to `/login` and returned to their requested path after login *only if their authenticated role permits it*.
   - Authenticated users visiting `/login`, `/register`, or another role's routes are immediately redirected to their own dashboard.
   - Any `401` on a protected call clears client session state once and redirects to `/login` without looping.

### Consultation Booking Flow

1. A visitor searches verified advocates via `GET /api/lawyers` (paginated, `.lean()`, projected fields) and opens `/lawyers/:slug`.
2. Selecting a date queries `GET /api/lawyers/:slug?date=YYYY-MM-DD`, returning already-booked slots so unavailable times are disabled.
3. Logged-in **clients** submit `POST /api/bookings`. MongoDB enforces a unique partial compound index on `{ lawyer, date, slot }` for active statuses (`Confirmed`, `Awaiting Confirmation`), returning `409 Conflict` if two clients race for the same slot.
4. Confirming creates a `VKC-2026-*` reference visible in both the Client Dashboard and the Advocate's Booking Requests queue.

---

## Security Measures Implemented

- **Password Encryption:** Passwords hashed with native C++ `bcrypt` (`cost factor = 12`). Password fields use `select: false` and are stripped in schema `toJSON` transforms.
- **Cookie-Based JWT Sessions:** Signed with `HS256` (`issuer`, `audience`, `1d` expiry) from `.env` `JWT_SECRET` and stored strictly in an `httpOnly`, `sameSite` (`strict` in production, `lax` in local dev), `secure` (in production) cookie—never in `localStorage`. `POST /api/auth/logout` clears the cookie.
- **Server-Side RBAC & Registration Guard:** `protect` verifies the cookie JWT and validates `decoded.role === user.role`; `authorizeRoles(...roles)` enforces `403 Forbidden` on role mismatches. `POST /api/auth/register` strictly restricts `role` to `"client"` or `"lawyer"` via Zod; admin accounts can only be created by the seed script.
- **Input & Parameter Validation:** All request bodies are validated with strict `zod` schemas (email format, password ≥ 8 chars with letter + number, length bounds), and all `:id` route parameters are checked with `mongoose.Types.ObjectId.isValid`.
- **Middleware Defense-in-Depth:** `helmet()` security headers, strict `CLIENT_ORIGIN` CORS allowlist (no wildcards), `express-rate-limit` (global + stricter limit on `/api/auth/login` and `/api/auth/register`), `express-mongo-sanitize`, `hpp`, and a `16kb` JSON payload limit.
- **Ownership Enforcement:** Clients can only list, cancel, or reschedule their own bookings; advocates can only view/respond to their own requests and update their own profile/availability.
- **Production-Safe Error Handler:** Generic `"Invalid email or password."` on failed logins and zero stack traces or internal details leaked when `NODE_ENV=production`.

---

## API Endpoints

| Method | Route | Access Role | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server & MongoDB health check |
| `POST` | `/api/auth/register` | Public | Register as `client` or `lawyer` and set `httpOnly` cookie |
| `POST` | `/api/auth/login` | Public | Authenticate user and set `httpOnly` cookie |
| `POST` | `/api/auth/logout` | Public | Clear authentication cookie |
| `GET` | `/api/auth/me` | Authenticated | Return current authenticated user |
| `GET` | `/api/lawyers` | Public | Paginated, filtered list of verified advocates |
| `GET` | `/api/lawyers/:id/slots` | Public | Generate UTC slots for `?date=YYYY-MM-DD`, mark booked, omit past |
| `GET` | `/api/lawyers/:idOrSlug` | Public | Advocate profile details |
| `POST` | `/api/bookings` | `client` | Create a `pending` consultation booking (rate-limited, atomic slot lock) |
| `PATCH` | `/api/bookings/:id/cancel` | `client` / `lawyer` (owner) | Cancel booking (`status: cancelled`, `isActive: false`) freeing slot |
| `PATCH` | `/api/bookings/:id/accept` | `lawyer` (owner) | Transition `pending` → `confirmed` and attach `meetingLink` |
| `PATCH` | `/api/bookings/:id/decline` | `lawyer` (owner) | Transition `pending` → `cancelled` (`isActive: false`) |
| `PATCH` | `/api/bookings/:id/complete` | `lawyer` (owner) | Transition `confirmed` → `completed` (`isActive: false`) |
| `GET` | `/api/client/dashboard` | `client` | Client dashboard summary + paginated bookings |
| `GET` | `/api/client/bookings` | `client` | Client's own paginated bookings |
| `PATCH` | `/api/client/bookings/:id` | `client` (owner) | Cancel or reschedule own booking |
| `GET` | `/api/lawyer/dashboard` | `lawyer` | Advocate profile, schedule, and paginated incoming requests |
| `GET` | `/api/lawyer/requests` | `lawyer` | Paginated requests addressed to the advocate |
| `PATCH` | `/api/lawyer/requests/:id` | `lawyer` (owner) | Validated status transition (`pending` → `confirmed`/`cancelled`, `confirmed` → `completed`/`cancelled`) |
| `PUT` | `/api/lawyer/profile` | `lawyer` (owner) | Update advocate city, courts, languages, and bio |
| `PUT` | `/api/lawyer/availability` | `lawyer` (owner) | Update weekly schedule (`startTime`, `endTime`, `slotDurationMinutes`) & days off |
| `GET` | `/api/admin/dashboard` | `admin` | Paginated advocate verification queue |
| `PATCH` | `/api/admin/verifications/:id` | `admin` | Set advocate verification status (`Verified`/`Rejected`/`Pending`) |

---

## Getting Started

### Prerequisites
- Node.js `v20+` (tested on `v24.19.0`)
- MongoDB running locally (e.g., `mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string

### 1. Clone & Install

```bash
git clone https://github.com/ghost2007-glitch/vakilconnect.git
cd vakilconnect

# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 2. Environment Setup

Create `server/.env` from `server/.env.example` and `client/.env` from `client/.env.example`:

```bash
# server/.env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/vakilconnect
JWT_SECRET=replace_with_a_long_random_secret_at_least_32_characters
JWT_EXPIRES_IN=1d
CLIENT_ORIGIN=http://localhost:5173,http://localhost:5174
CLIENT_URL=http://localhost:5173
CRON_SECRET=replace_with_a_random_cron_secret_at_least_16_chars
API_RATE_LIMIT_MAX=1000
AUTH_RATE_LIMIT_MAX=20

# Required only when running seed scripts locally
ADMIN_EMAIL=your-private-admin-email@example.com
ADMIN_PASSWORD=your-private-admin-password
```

```bash
# client/.env
VITE_API_URL=http://localhost:5000/api
```

### 3. Seed Demo Data

The seed script always refuses to run when `NODE_ENV=production`, requires an explicit opt-in (`ALLOW_SEED=true` + `--confirm-seed`), and reads admin credentials strictly from `ADMIN_EMAIL` and `ADMIN_PASSWORD`:

```bash
cd server
# PowerShell:
$env:ALLOW_SEED="true"; $env:ADMIN_EMAIL="admin@example.com"; $env:ADMIN_PASSWORD="YourStrongPassword1"; npm run seed -- --confirm-seed

# bash / zsh:
ALLOW_SEED=true ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=YourStrongPassword1 node scripts/seed.js --confirm-seed
```

> **Note:** To seed MongoDB Atlas once from your machine, temporarily pass your Atlas `MONGO_URI` when running the command above locally (with `NODE_ENV` unset or `development`). Never commit `MONGO_URI` or admin passwords.

### 4. Run Both Apps

```bash
# Terminal 1 — Backend (default port 5000)
cd server
npm run dev

# Terminal 2 — Frontend (default port 5173, falls back to 5174 if 5173 is busy)
cd client
npm run dev
```

---

## Demo Credentials

> **Important:** The client and lawyer accounts below are fake demo accounts created by the seed script for evaluation and testing. **Admin access is private**—admin credentials are injected exclusively via `ADMIN_EMAIL` and `ADMIN_PASSWORD` environment variables during seeding and are never published.

| Role | Name | Email | Password | Lands On |
| :--- | :--- | :--- | :--- | :--- |
| **Admin** | Verification Admin | *Private (`ADMIN_EMAIL`)* | *Private (`ADMIN_PASSWORD`)* | `/admin/dashboard` |
| **Lawyer 1** | Adv. Arjun Mehta | `lawyer1@vakilconnect.demo` | `Demo@1234` | `/lawyer/dashboard` |
| **Lawyer 2** | Adv. Priya Sharma | `lawyer2@vakilconnect.demo` | `Demo@1234` | `/lawyer/dashboard` |
| **Lawyer 3** | Adv. Rohan Deshmukh | `lawyer3@vakilconnect.demo` | `Demo@1234` | `/lawyer/dashboard` |
| **Client 1** | Siddharth Rao | `client1@vakilconnect.demo` | `Demo@1234` | `/client/dashboard` |
| **Client 2** | Neha Kulkarni | `client2@vakilconnect.demo` | `Demo@1234` | `/client/dashboard` |

---

## Preventing Double-Booking

VakilConnect prevents race conditions and overlapping consultations at the database layer rather than relying on fragile "check-then-insert" application logic:

- **Weekly Schedule & Exceptions (`server/models/Availability.js`):** Each advocate stores a weekly schedule (`dayOfWeek`, `startTime`, `endTime`, `slotDurationMinutes`) plus date-specific day-off exceptions. `GET /api/lawyers/:id/slots?date=YYYY-MM-DD` generates exact UTC slot windows (`slotStart`, `slotEnd`), excludes past timestamps, and marks slots currently held by active bookings as unavailable.
- **Unique Partial Index (`uniq_active_lawyer_slot`):** The `Booking` schema enforces a unique partial index on `{ lawyer: 1, slotStart: 1 }` with `partialFilterExpression: { isActive: true }`. Mongoose `pre('validate')`, `pre('save')`, and `pre('findOneAndUpdate')` hooks automatically keep `isActive` synchronized (`true` for `pending` and `confirmed`; `false` for `completed` and `cancelled`). Startup `ensureIndexes()` runs `syncIndexes()` and verifies that `uniq_active_lawyer_slot` exists in MongoDB.
- **Atomic `409 Conflict` Handling & UI Refresh:** `POST /api/bookings` validates that the slot belongs to the advocate's schedule, is in the future, and is not a self-booking, then inserts directly. When concurrent requests race for the same slot, MongoDB rejects losers with duplicate-key error `11000`, which the API maps to HTTP `409` (`"This slot was just booked by someone else. Please choose another time."`). On the frontend (`LawyerProfilePage.jsx`), receiving `409` displays the message and automatically refreshes the slot list while the submit button stays disabled during in-flight requests.
- **Releasing Cancelled Slots & 24-Hour Expiration:** Cancelling (`PATCH /api/bookings/:id/cancel`) or declining (`PATCH /api/bookings/:id/decline`) sets `status: "cancelled"` and `isActive: false`, immediately freeing the slot for rebooking. A background job (`server/jobs/bookingExpiration.js`) cancels stale `pending` holds older than 24 hours.
- **Concurrency Test Results (`npm run test:booking`):**
  - Fired **50 simultaneous `POST /api/bookings` requests** from 50 distinct logged-in client accounts for the same lawyer and UTC `slotStart`.
  - **Result:** Exactly **1 booking created (`201`)**, **49 rejected (`409 Conflict`)**, and **1 active booking document** persisted in MongoDB.
  - Verified that cancelling the winning booking immediately frees the slot for rebooking (`201`), past and unscheduled slots are rejected (`400`), and cross-client/cross-lawyer ownership checks return `403`.

---

## Deployment

VakilConnect is deployed as **two separate Vercel projects** linked to the same GitHub repository (`main` branch auto-deploy):

| Project | Root Directory | Purpose |
| :--- | :--- | :--- |
| `vakilconnect` | `client` | React + Vite SPA + `/api/(.*)` proxy rewrite to backend |
| `vakilconnect-api` | `server` | Express serverless API (`api/index.js`) + Cron endpoint |

### First-Party Cookie Proxy
In production, the frontend builds with `VITE_API_URL=/api` (`client/.env.production`) and `client/vercel.json` rewrites `/api/(.*)` to the deployed `vakilconnect-api` backend **before** the SPA fallback rewrite (`/(.*) -> /index.html`). All authentication cookies remain first-party on the frontend origin.

### Required Environment Variables (Names Only)

Configure these in **Vercel Project Settings -> Environment Variables** for `vakilconnect-api`:
- `MONGO_URI` — MongoDB Atlas connection string
- `JWT_SECRET` — Random cryptographic secret (32+ characters, distinct from local dev)
- `CLIENT_URL` — Deployed frontend origin (`https://<your-frontend-domain>`) for strict CORS allowlisting
- `CRON_SECRET` — Random secret (16+ characters) verified in `Authorization: Bearer ...` on `/api/cron/expire-bookings`
- `NODE_ENV` — `production`

### Scheduled Pending-Booking Expiration (Vercel Cron)
`server/vercel.json` configures a daily Vercel Cron job hitting `GET /api/cron/expire-bookings`. The handler validates the `CRON_SECRET` Bearer token in constant time before calling `expireStalePendingBookings()` to cancel `pending` bookings older than 24 hours (`isActive: false`), freeing those slots.

### MongoDB Atlas Network Setting
Because Vercel serverless functions use dynamic outbound IP addresses, add `0.0.0.0/0` ("Allow Access from Anywhere") under **MongoDB Atlas -> Network Access -> IP Access List**, combined with strong SCRAM database user credentials in `MONGO_URI`.

---

## Performance & Load-Test Results

Tested locally using `autocannon` (`server/scripts/loadtest.js`) simulating **100 concurrent users** cycling across `POST /api/auth/login`, `GET /api/lawyers?page=1&limit=10`, and `GET /api/lawyers/arjun-mehta?date=2026-12-20` for **30 seconds** (`UV_THREADPOOL_SIZE=16`, benchmark rate-limit ceiling lifted during test):

- **Bottleneck Found & Fixed:** Initial load testing with pure-JS `bcryptjs` (cost factor 12) froze the single Node.js event loop under 100 concurrent logins, causing 100% request timeouts. Switching to native C++ `bcrypt` (offloading Blowfish hashing to `libuv` worker threads with `UV_THREADPOOL_SIZE=16`) alongside Mongoose `maxPoolSize: 50`, `.lean()` queries, field projections, compound indexes, and `compression` resolved the bottleneck completely.
- **Measured Results (30.18s, 100 connections):**
  - **Completed Requests:** `2,483` (`2xx`: `2,483`)
  - **Throughput (avg):** `82.77 req/sec` (`199 kB/sec`)
  - **Latency (avg):** `1,142.74 ms` (includes cost-12 `bcrypt` login verification on 1/3 of requests; `p50`: `174 ms`, `2.5%`: `2 ms`)
  - **Latency (p90 / p97.5 / p99):** `3,435 ms` / `3,842 ms` / `3,941 ms`
  - **Error Rate:** `0.00%` (`0` non-2xx, `0` socket errors, `0` timeouts)

---

## Screenshots

- *Landing Page (`/`) — Hero Search, Practice Areas & How It Works* (`docs/screenshots/landing.png`)
- *Search Results (`/lawyers`) — Filter Sidebar & Bar-Verified Advocate Cards* (`docs/screenshots/search.png`)
- *Advocate Profile (`/lawyers/arjun-mehta`) — Credentials, Timeline & Booking Panel* (`docs/screenshots/profile.png`)
- *Client, Lawyer & Admin Dashboards* (`docs/screenshots/dashboards.png`)

---

## Future Improvements

- **Online Payments:** Razorpay/Stripe integration for consultation fee escrow and automated invoices.
- **Real-Time Messaging:** Encrypted pre-consultation document sharing and WebSocket chat.
- **Video Call Integration:** Built-in WebRTC / LiveKit consultation rooms inside the browser.
- **Email & Calendar Notifications:** Automated ICS invites and reminder emails via transactional mailers.
- **Moderated Case Feedback:** Structured procedural feedback without marketplace star rankings.

---

## License

This project is licensed under the **MIT License**.

**Author:** Dinesh (`@ghost2007-glitch`)
