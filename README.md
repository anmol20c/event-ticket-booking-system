# Stubby: Event Ticket Booking System

A full-stack event ticketing app built for the Incubyte TDD kata. Browse upcoming events, search and
filter, book tickets, cancel bookings, and (as an admin) manage events and seats.

- **Backend:** Python 3.12, FastAPI, SQLAlchemy 2, SQLite (file-based, swap to PostgreSQL via `DATABASE_URL`), JWT auth
- **Frontend:** React 18, Vite, Tailwind CSS 3, React Router
- **Tests:** pytest + pytest-cov (72 tests, 96% coverage) and Vitest + Testing Library (15 tests)

## Contents
1. [Features](#features) · 2. [Business rules](#business-rules) · 3. [API](#api) · 4. [Run locally](#run-locally)
5. [Tests and TDD](#tests-and-tdd) · 6. [Design decisions](#design-decisions) · 7. [Screenshots](#screenshots)
8. [Deploying](#deploying) · 9. [My AI Usage](#my-ai-usage)

## Features
- Register and log in; JWT bearer tokens protect every event and booking endpoint.
- Event dashboard shown as tickets, with debounced free-text search, category chips, price and date-range filters.
- **Book** opens a stepper to choose the ticket count with a live total. The button is disabled when an event is sold out or has started.
- **My bookings** lists your bookings (upcoming vs. past/cancelled) with a **Cancel** button where cancelling is still allowed.
- **Admin:** create, edit and delete events, and add seats, from the *Manage events* page.
- Responsive layout, keyboard-accessible dialogs, visible focus, reduced-motion support.

## Business rules
All enforced in the backend service layer and covered by tests.

| Rule | Behaviour |
|---|---|
| Unique event code | Duplicate code on create **or** update → `409` with the code in the message. Codes are upper-cased, so `abc-1` and `ABC-1` collide. |
| Ticket count | Must be a whole number ≥ 1 (`0`, `-1`, `1.5`, `"2"`, `true`, `null` → `422`) and ≤ seats available (`409` with how many are left). Seats never change on a rejected request. |
| No past events | Booking an event that has started → `409`. |
| Booking record | Stores user, event, tickets, **unit price at booking time**, total, booking timestamp and status (`confirmed`/`cancelled`). |
| Cancellation | Only the booker (`403` for anyone else, admins included), only before the event starts, never twice (`409`). Seats are returned exactly once. |
| No overselling | Seats are claimed with a guarded `UPDATE ... WHERE seats_available >= n`, so concurrent requests cannot oversell. |

## API
Interactive docs: <http://localhost:8000/docs>. Errors are `{"detail": "human readable message"}`.

| Method & path | Auth | Description |
|---|---|---|
| `POST /api/auth/register` | public | `{name, email, password}`; role is never taken from the request |
| `POST /api/auth/login` | public | returns `{access_token, token_type, user}` |
| `GET /api/auth/me` | user | current user |
| `GET /api/events` | user | upcoming events, soonest first |
| `GET /api/events/search` | user | `q, name, venue, category, date_from, date_to, min_price, max_price, include_past` |
| `GET /api/events/{id}` | user | one event |
| `POST /api/events` | admin | create |
| `PUT /api/events/{id}` | admin | partial update |
| `DELETE /api/events/{id}` | admin | delete (its bookings are removed too) |
| `POST /api/events/{id}/add-seats` | admin | `{"seats": 50}` |
| `POST /api/events/{id}/book` | user | `{"tickets": 2}` |
| `GET /api/bookings/me` | user | my bookings, newest first, with a `can_cancel` flag |
| `POST /api/bookings/{id}/cancel` | owner | cancel |

Admins are the emails listed in `ADMIN_EMAILS` (default `admin@example.com`); registering with one of them
grants the role, and `python -m app.seed` creates that account.

## Run locally
Requirements: Python 3.11+, Node 18+.

### Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                                    # optional; sensible dev defaults exist
python -m app.seed                                      # admin account + 13 demo events (idempotent)
uvicorn app.main:app --reload --port 8000
```
Demo admin: `admin@example.com` / `Admin@12345` (override with `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`).

### Frontend
```bash
cd frontend
npm install
npm run dev                                             # http://localhost:5173 (proxies /api to :8000)
```

## Tests and TDD
```bash
cd backend  && python -m pytest        # 72 tests + coverage report
cd frontend && npm test                # 15 tests
```
Full output: [docs/TEST_REPORT.md](docs/TEST_REPORT.md).

The backend was built with strict **Red → Green** cycles. Each feature has a `test(...) (RED)` commit whose
tests fail, followed by a `feat(...) (GREEN)` commit that makes them pass. See `git log --oneline`:

```
test(auth):     failing tests for register, login, JWT and /me        (RED)
feat(auth):     implement registration, login, JWT auth               (GREEN)
test(events):   failing tests for CRUD, unique code, seats, search    (RED)
feat(events):   implement event CRUD, unique codes, add-seats, search (GREEN)
test(bookings): failing tests for booking, my-bookings, cancellation  (RED)
feat(bookings): implement booking and cancellation                    (GREEN)
```

## Design decisions
- **Layered backend:** routers (HTTP) → services (business rules) → models. Routers hold no logic, which keeps rules testable and each module single-purpose.
- **UTC everywhere:** a `UTCDateTime` column type stores naive UTC and returns aware datetimes, avoiding SQLite timezone bugs.
- **Same error for unknown email and wrong password** on login, and scrypt password hashing from the standard library.
- **Price snapshot:** a booking stores the unit price at booking time, so later price edits never change past totals.
- **Deleting an event cascades to its bookings.** The alternative (blocking deletion) would make events with bookings undeletable, since admins cannot cancel other people's bookings.
- **Admin role is server-configured**, never self-selected at registration.
- **Frontend:** the ticket-with-stub card is the one memorable visual element; everything else stays quiet (ink/paper palette, saffron accent, Bricolage Grotesque + DM Sans).

## Screenshots
Add screenshots of the running app to `docs/screenshots/` and reference them here:

<!-- ![Events dashboard](docs/screenshots/events.png) -->
<!-- ![Booking dialog](docs/screenshots/book.png) -->
<!-- ![My bookings](docs/screenshots/bookings.png) -->
<!-- ![Admin](docs/screenshots/admin.png) -->

## Deploying
- **API:** any Python host (Render, Railway, Fly). Start command `uvicorn app.main:app --host 0.0.0.0 --port $PORT`; set `SECRET_KEY`, `DATABASE_URL` (PostgreSQL recommended in production), `ADMIN_EMAILS` and `CORS_ORIGINS`.
- **Web:** Vercel/Netlify with root `frontend`, build `npm run build`, output `dist`, env `VITE_API_URL=https://<your-api>/api`. Add an SPA fallback rewrite to `index.html`.

## My AI Usage

**Tools used:** Claude (Anthropic) in the claude.ai chat interface, with its code execution sandbox for running the tests.

**How I used it**
- Generated the project skeleton, backend (models, services, routers), React frontend, seed script and docs from the kata brief.
- Wrote each test suite first and ran it to confirm it failed (RED) before generating the implementation, then ran it again to confirm it passed (GREEN). Test runs happened in the sandbox, not just in the prose.
- Every commit made with AI help carries a `Co-authored-by: Claude <noreply@anthropic.com>` trailer.
- The complete, unedited chat history is in [`prompts/`](prompts/).

**Reflection**
- AI made the TDD loop fast: a test suite and its implementation took minutes, so tests stayed ahead of the code instead of being backfilled.
- It was most valuable for edge-case enumeration (ticket counts like `1.5`, `"2"` and `true`, forged and expired tokens, double cancellation) and for race-safe seat handling.
- A test run caught a mismatch between my intended status code (`400`) and the test's `422` for inverted ranges; I fixed the code by adding a `422` error type.
- It cannot judge product fit: choices such as cascading deletes, the admin-by-email model and currency defaults are trade-offs I need to be able to defend and change.

**Personal notes:** *(add your own reflection here before the interview.)*
