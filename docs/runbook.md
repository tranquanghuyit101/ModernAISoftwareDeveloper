# Runbook – UniEvent

## Service overview
- **Frontend URL:** `https://unievent-bytecraft.vercel.app` (Vercel, static Vite build from `client/`)
- **Backend URL:** `https://unievent-api.onrender.com` (Render Web Service, Node/Express from `server/`)
- **Health check:** `GET /health` -> returns `200 { "status": "ok", "db": "ok" }` or `503` if PostgreSQL is unreachable
- **Database:** Neon / Supabase managed PostgreSQL (`DATABASE_URL`)
- **Owners (on-call):** Tran Quoc Huy (Security & DevOps lead), Pham Thu Ha (Tech lead)

## Run locally
```bash
cp .env.example .env
npm install
DATABASE_URL="file:./dev.db" npm run db:local -w server
npm run dev
```

## Environment variables
| Name | Where set | Purpose |
|------|-----------|---------|
| `PORT` | Render (`3000` locally) | HTTP listen port |
| `NODE_ENV` | Render (`production`) | Enables strict env check on startup |
| `DATABASE_URL` | Render env | PostgreSQL connection string (Neon/Supabase) |
| `JWT_SECRET` | Render env (auto-generated) | Signs 7-day JWT auth tokens (min 16 chars) |
| `CORS_ORIGIN` | Render env | Allowed Vercel frontend origin (`https://...`) |
| `LOG_LEVEL` | Render env (`info`) | Pino JSON log level |
| `VITE_API_URL` | Vercel env | Backend base URL for browser fetch calls |

## Deploy
1. Merge tested PR into `main` (GitHub Actions CI must be green).
2. Render auto-builds from `render.yaml`: `npm ci && npm run db:prod -w server && npm run build -w server` and starts `npm run start -w server`.
3. Vercel auto-builds `client/` (`npm run build`) and publishes `client/dist`.
4. Verify `GET https://<backend>/health` returns `{"status":"ok","db":"ok"}` and test creating + RSVP'ing to an event on the public URL.

## Roll back
1. **Render:** Open Render Dashboard -> `unievent-api` -> *Events* -> click **Rollback to this deploy** on the last healthy deploy.
2. **Vercel:** Open Vercel Dashboard -> *Deployments* -> click `...` -> **Instant Rollback** on the previous production deployment.
3. **Git (if code regression):** Run `git revert <bad-commit-sha>` on a hotfix branch, open PR, and merge to `main`.

## Known issues / common alerts
| Symptom | Likely cause | First action |
|---------|-------------|--------------|
| First request takes 30–50 s | Render free-tier instance woke from sleep | Wait 45 s and retry `/health` |
| `/health` returns `503` | Invalid `DATABASE_URL` or Neon paused/unreachable | Inspect Pino logs for `"level":50`, verify `DATABASE_URL` in Render env |
| Browser shows CORS / network error while `/health` is 200 | `CORS_ORIGIN` mismatch or wrong `VITE_API_URL` | Check browser DevTools console and compare `CORS_ORIGIN` on Render with Vercel URL |
| Server crashes on boot | Missing `JWT_SECRET` or `DATABASE_URL` (`getEnvConfig(true)`) | Check Render deploy logs for `Missing required environment variables` |
