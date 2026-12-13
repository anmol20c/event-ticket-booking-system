# Stubby: Event Ticket Booking System

A full-stack event ticketing application built for the Incubyte Event Ticket Booking kata. Users can browse and filter events, book tickets, view and cancel their bookings, while administrators can manage events and seat availability.

## Technology stack

- **Backend:** Python, FastAPI, SQLAlchemy 2, SQLite, JWT authentication
- **Frontend:** React 18, Vite, Tailwind CSS 3, React Router
- **Backend tests:** pytest + pytest-cov
- **Frontend tests:** Vitest + Testing Library

## Features

- User registration and login with JWT-protected routes.
- Event browsing with debounced search, category, price and date filters.
- Ticket booking with a live total and availability checks.
- Personal booking history and cancellation where permitted.
- Admin event creation, editing, deletion and seat management.
- Responsive interface with keyboard-accessible dialogs and visible focus states.

## Business rules

The backend service layer enforces the following rules:

| Rule | Behaviour |
|---|---|
| Unique event code | Codes are normalized to uppercase; duplicate codes return HTTP 409. |
| Ticket count | Must be a whole number of at least one and cannot exceed available seats. |
| Past events | Booking is rejected once an event has started. |
| Booking record | Stores user, event, ticket count, unit price at booking time, total, timestamp and status. |
| Cancellation | Only the booking owner can cancel, only before the event starts, and only once. |
| Seat availability | A guarded database update prevents concurrent bookings from overselling seats. |

## API overview

Interactive API documentation is available at `http://localhost:8000/docs` when the backend is running.

| Method & path | Access | Description |
|---|---|---|
| `POST /api/auth/register` | Public | Register a user |
| `POST /api/auth/login` | Public | Authenticate and receive a token |
| `GET /api/auth/me` | User | Get the current user |
| `GET /api/events` | User | List upcoming events |
| `GET /api/events/search` | User | Search and filter events |
| `GET /api/events/{id}` | User | Get event details |
| `POST /api/events` | Admin | Create an event |
| `PUT /api/events/{id}` | Admin | Update an event |
| `DELETE /api/events/{id}` | Admin | Delete an event |
| `POST /api/events/{id}/add-seats` | Admin | Increase event capacity |
| `POST /api/events/{id}/book` | User | Book tickets |
| `GET /api/bookings/me` | User | List the current user's bookings |
| `POST /api/bookings/{id}/cancel` | Owner | Cancel a booking |

Admin accounts are configured through `ADMIN_EMAILS`. The seed script creates the configured demo administrator and sample events.

## Run locally

Requirements: Python 3.11+ and Node.js 18+.

### Backend

```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
source .venv/bin/activate
pip install -r requirements.txt
# Optional: copy .env.example to .env and adjust settings
python -m app.seed
uvicorn app.main:app --reload --port 8000
```

The development seed administrator defaults to `admin@example.com` / `Admin@12345`. Change these credentials for any shared or deployed environment.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The Vite development server runs at `http://localhost:5173` and proxies API requests to the local backend.

## Tests

### Backend

Run:

```bash
cd backend
python -m pytest
```

**Verified during this review:** 72 tests passed; pytest-cov reported 96% total statement coverage.

Detailed report: [docs/TEST_REPORT.md](docs/TEST_REPORT.md).

### Frontend

Run:

```bash
cd frontend
npm test
```

The supplied test report records 15 passing Vitest tests. The frontend suite was not independently rerun in this review environment.

## Test-driven development history

The supplied Git bundle contains the original 11-commit development history, including RED/GREEN pairs for authentication, events and bookings. The bundle's commit metadata identifies Anmol Choudhary as author and does **not** contain Claude co-author trailers.

**Submission note:** the GitHub branch must be updated with the original TDD history before the repository is submitted if the assessment requires the individual RED/GREEN commits to be visible on GitHub. Review the GitHub-versus-bundle diff and preserve any GitHub-only files before pushing; do not blindly force-push.

## Design decisions

- **Layered backend:** routers handle HTTP, services implement business rules, and models represent persisted data.
- **UTC timestamps:** a custom SQLAlchemy type handles SQLite timezone limitations.
- **Password security:** passwords are hashed with scrypt; login errors avoid revealing whether an email exists.
- **Price snapshot:** historical booking totals do not change when an event price is edited.
- **Admin authorization:** admin privileges are determined by server configuration, not by a client-supplied role.
- **Concurrency:** seat claims use a guarded update to prevent overselling.

## Screenshots

Screenshots of the running application are not included yet. Before final submission, add genuine captures of the event listing, booking flow, booking history and admin interface under `docs/screenshots/`, then embed them here.

## AI usage and required evidence

The AI-use disclosure and evidence must describe the tools and sessions actually used by the author. Do not claim that every commit has an AI co-author trailer: the supplied bundle's commits do not contain those trailers.

The unedited AI conversation export is not included in the supplied project archive. The file currently in `prompts/` is only an instruction placeholder, not an export. Replace it with the required original, unedited export(s) for every AI session used in this assessment, and update this section with the exact tools used. Do not substitute a summary or a model-written reflection for the original evidence.

## Further improvements

Potential next steps include adding integration tests against PostgreSQL, expanding frontend test coverage, deploying the API and frontend, and adding production-grade account and secret-management practices.
