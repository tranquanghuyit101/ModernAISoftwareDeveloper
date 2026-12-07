# UniEvent – Campus Club Events & Smart RSVP Hub

> Course 4 – The Modern AI Software Developer · Team ByteCraft

## Overview
UniEvent helps university students discover club events in one place, RSVP with real-time capacity limits, and check Open-Meteo weather advisories for outdoor campus activities.

## Live URLs (Lab 09 Deployment Template)
- **Frontend (Vercel):** `https://unievent-bytecraft.vercel.app` *(configure via `vercel.json` and `VITE_API_URL`)*
- **Backend (Render):** `https://unievent-api.onrender.com` *(configure via `render.yaml`)*
- **Health check:** `GET /health` -> `{ "status": "ok", "db": "ok" }`

## Tech Stack
- **Frontend:** React 19 + Vite + TypeScript (`/client`), CSS design tokens (`client/src/styles/tokens.css`)
- **Backend:** Node.js + Express + TypeScript (`/server`), Pino JSON logging, Zod validation
- **Database:** Prisma ORM (`server/prisma/schema.prisma` PostgreSQL for prod; `schema.sqlite.prisma` for local dev & tests)
- **Testing & CI:** Vitest + Supertest + Testing Library + Playwright E2E + GitHub Actions (`.github/workflows/ci.yml`)

## Local Setup & Run
1. Copy the environment template:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies across workspaces:
   ```bash
   npm install
   ```
3. Initialize local SQLite database:
   ```bash
   DATABASE_URL="file:./dev.db" npm run db:local -w server
   ```
4. Start both backend (`http://localhost:3000`) and frontend (`http://localhost:5173`):
   ```bash
   npm run dev
   ```

## Available Scripts
- `npm run dev` – start `server` and `client` concurrently
- `npm run build` – TypeScript compile & Vite production bundle
- `npm test` – run all server API/unit tests and client component tests
- `npm run test:e2e` – run Playwright end-to-end tests in `/e2e`
- `npm run lint` – run ESLint across both workspaces

## Team Roles (Rotated at Session 6)
| Member | S1–S5 Role | S6–S10 Role |
|--------|------------|-------------|
| Nguyen Minh Anh | Product/Spec owner | Reviewer |
| Tran Quoc Huy | Tech lead | Security & DevOps lead |
| Le Hoang Nam | QA/Test lead | Product/Spec owner |
| Pham Thu Ha | Security & DevOps lead | Tech lead |
| Vo Duc Thinh | Reviewer | QA/Test lead |

## Project Documentation
- [Problem Statement](docs/problem-statement.md)
- [Product Requirements Document (PRD)](docs/PRD.md)
- [Agent Context Rules](CLAUDE.md)
- [Automations Write-Up](docs/automations.md)
- [Security Report](docs/security-report.md)
- [Review Comparison Report](docs/review-comparison.md)
- [Bug Hunt Notes](docs/bug-hunt.md)
- [Operations Runbook](docs/runbook.md)
- [Incident Drill Postmortem](docs/postmortem-drill.md)
- [Final Report](docs/final-report.md)
- [Demo Day Slides (PDF)](docs/demo-day.pdf)
