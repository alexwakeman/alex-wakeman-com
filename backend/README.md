# backend — alexwakeman.com API

Secure FastAPI backend for the portfolio's **AI Playground**. The AI call is a
**stub** behind a provider-agnostic interface; the focus of this milestone is
the abuse-prevention layer (per-IP rate limiting, server-side Origin guard,
body-size cap, security headers, strict CORS).

## Run locally

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -e ".[dev]"
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

- `GET /api/health` → always `200` (rate-limit exempt; Railway probe target).
- `POST /api/playground` → stub echo. Per-route rate limited; requires an
  allowed `Origin`/`Referer`.

## Security model

CORS only constrains browsers. The **Origin guard** middleware enforces the
same allowlist server-side for non-browser clients too — but `Origin`/`Referer`
are spoofable, so this is **defense-in-depth + rate limiting, not
authentication**. When a real costed LLM is wired in, add a server-issued
token / Turnstile.

## Deploy (Railway)

One service with **Root Directory = `backend`** so Railway reads this
`railway.json`/`Dockerfile`. Service vars: `ENVIRONMENT=production`,
`ALLOWED_ORIGINS=https://alexwakeman.com,https://www.alexwakeman.com`, the rate
limits, and `LLM_PROVIDER=stub`. Healthcheck `/api/health`.
