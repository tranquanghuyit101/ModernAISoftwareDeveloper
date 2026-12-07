# PRD – UniEvent (v1)

> Product Requirements Document written for **humans and coding agents**. Short, specific, and testable.
> Committed as `docs/PRD.md`.

## 1. Goal
UniEvent solves fragmented campus event discovery and manual Google Form headcounts by giving university students and club organizers one central web app to publish events, track real-time RSVPs with capacity limits, and view weather advisories for outdoor activities.

## 2. Users & roles
| Role | Description | What they can do |
|------|-------------|------------------|
| Guest | Not signed in | View and search published events, view event details and weather advisory |
| Member | Signed-in student or organizer | All Guest actions + create events, edit/delete **own** events, create/update/cancel **own** RSVPs |

## 3. User stories & acceptance criteria
MoSCoW priority: **M**ust / **S**hould / **C**ould / **W**on't.

### US-01 (Must) – Event CRUD Management
**As a** Member (club organizer), **I want** to create, view, edit, and delete campus events, **so that** students always see accurate schedules and locations.

Acceptance criteria (Given / When / Then):
- **Given** I am signed in, **when** I submit the Create Event form with an empty title, **then** the server returns `400` with `{ "error": "Title is required" }` and the UI displays the error without saving.
- **Given** I am signed in and submit a valid event (`title`, `location`, `eventDate`, `capacity >= 1`), **when** the request succeeds, **then** `POST /api/events` returns `201` with the created event and it appears in the event list.
- **Given** I am viewing an event I created, **when** I click Edit and save a new title or Delete and confirm, **then** the change persists in the database and updates the UI immediately.

### US-02 (Must) – Authentication & Server-Side Ownership Rules
**As a** Member, **I want** to sign up and sign in securely and restrict event edits/deletes to the event owner, **so that** unauthorized users cannot alter or remove another club's event.

Acceptance criteria (Given / When / Then):
- **Given** a new email and password (min 8 chars), **when** I submit `POST /api/auth/register`, **then** my password is hashed with bcrypt, a user record is created, and a JWT auth token is returned (never returning `passwordHash`).
- **Given** I am not signed in, **when** I send `POST /api/events`, **then** the server returns `401` with `{ "error": "Authentication required" }`.
- **Given** I am signed in as User B and try to `PUT` or `DELETE` an event owned by User A, **when** the request reaches the server, **then** the server returns `403` with `{ "error": "Forbidden: you do not own this event" }`.

### US-03 (Must) – Event RSVP & Capacity Enforcement
**As a** signed-in student, **I want** to RSVP (`GOING` or `INTERESTED`) to an event and cancel my RSVP, **so that** organizers get an accurate headcount and events never exceed capacity.

Acceptance criteria (Given / When / Then):
- **Given** an event has `capacity = 2` and currently 2 `GOING` RSVPs, **when** a third user sends `POST /api/events/:id/rsvp` with `status: "GOING"`, **then** the server returns `409` with `{ "error": "Event is at full capacity" }`.
- **Given** an event has available capacity, **when** I send `POST /api/events/:id/rsvp` with `status: "GOING"`, **then** the server returns `201` (or `200` on update), increments the displayed `goingCount`, and lists my RSVP status.
- **Given** I have an existing RSVP on an event, **when** I send `DELETE /api/events/:id/rsvp`, **then** my RSVP is removed and `goingCount` decreases by 1.

### US-04 (Must) – Search, Filter & Outdoor Weather Advisory
**As a** student, **I want** to search events by title/location, filter by category, and view a weather forecast for outdoor events, **so that** I can find relevant events and know if rain is expected.

Acceptance criteria (Given / When / Then):
- **Given** events exist in categories `Workshop`, `Sports`, and `Social`, **when** I call `GET /api/events?category=Workshop&q=AI`, **then** only matching events are returned (case-insensitive substring match on title/location).
- **Given** an outdoor event with a city/location, **when** I request `GET /api/events/:id/weather`, **then** the backend fetches Open-Meteo forecast data (with a 5 s timeout) and returns temperature range, rain probability, and a readiness tip (or a graceful `unavailable` fallback if the external API fails).

### US-05 (Must) – Responsive Accessible UI
**As a** student on a smartphone, **I want** the event feed, creation modal/form, and RSVP buttons to work cleanly at 375 px width with full keyboard navigation, **so that** I can use UniEvent on the go.

Acceptance criteria (Given / When / Then):
- **Given** a 375 px mobile viewport, **when** I load the home page, **then** there is no horizontal overflow and all cards, filters, and action buttons remain readable and clickable.
- **Given** keyboard-only navigation (`Tab`, `Enter`, `Escape`), **when** I navigate forms and buttons, **then** every input has a visible `<label>`, focus ring is visible, and error alerts use `role="alert"`.

### US-06 (Should) – Export Attendee Summary
**As an** organizer, **I want** to view a breakdown of `GOING` vs `INTERESTED` counts on my event card, **so that** I can estimate snacks and seating.

### US-07 (Could) – Calendar `.ics` Export
**As a** student, **I want** to download an `.ics` file for an event. *(Deferred unless time remains.)*

## 4. Data model (v1)
| Entity | Key fields | Relations |
|--------|-----------|-----------|
| User | id, email (unique), passwordHash, name, createdAt | 1–n Event, 1–n Rsvp |
| Event | id, title, description, category, location, city, eventDate, capacity, isOutdoor, ownerId, createdAt, updatedAt | n–1 User (owner), 1–n Rsvp |
| Rsvp | id, status (`GOING` \| `INTERESTED`), note, userId, eventId, createdAt, updatedAt | n–1 User, n–1 Event (unique `(userId, eventId)`) |

## 5. Main screens / flow
1. **Event Feed (`/`)**: Header (logo, login/user menu, "+ New Event"), search & category filter bar, responsive event cards with Going count / capacity badge and quick RSVP / Details.
2. **Auth Modal / Page (`/login`, `/register`)**: Email + password + name (for register) with inline validation errors.
3. **Event Detail & Weather Panel (`/events/:id`)**: Full description, attendee count, RSVP controls, Open-Meteo weather advisory widget (for outdoor events), and Edit/Delete actions (shown to owner).

## 6. Non-functional requirements (measurable)
- Event list API and UI render < 1 s for 50 events on localhost.
- Passwords hashed with `bcryptjs` (cost >= 10); ownership checks enforced on the server for every mutation.
- Works on a 375 px wide phone screen without horizontal scroll; Lighthouse Accessibility >= 90.
- Structured JSON logs (`pino`) with `requestId` and no stack traces returned to clients.

## 7. Out of scope (explicitly excluded)
- Paid tickets, Stripe/VNPay, or QR-code check-in scanners.
- Real-time chat, direct messaging, or push notifications.
- Admin moderation dashboard or multi-tenant university SSO (OAuth).
- Image file uploads (use text/category icons only).

## 8. Constraints
- Stack: React + Vite + TypeScript (`client/`), Node.js + Express + TypeScript (`server/`), Prisma ORM (SQLite local/test, PostgreSQL prod), Zod validation, Vitest + Supertest + Playwright.
- Free-tier deployment only (Vercel + Render + Neon/Supabase). No paid APIs.

## 9. Open questions
- Should `city` default to `"Ho Chi Minh City"` if the organizer leaves city blank on an outdoor event? (Resolved: default to `"Ho Chi Minh City"` so weather lookup always has a valid query unless overridden.)
