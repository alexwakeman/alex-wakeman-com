# alexwakeman.com

Personal portfolio + **AI Playground** for **Alex Wakeman** ([Corevo Systems Limited](https://alexwakeman.com)).

Nature-themed landing page with a hand-built **2D canvas "digital tree"** that grows organically from a sapling, a scroll-driven experience timeline, and a scaffolded AI Playground backed by a secure Python API.

## Status

🌳 **Both services built.** The secure FastAPI backend (stubbed AI Playground) and the React/Canvas frontend (growing tree, scroll experience, portfolio + Playground UI) are implemented and verified locally. Next: wire a real LLM provider and deploy the two services to Railway. The original spec lives in **[PLAN.md](./PLAN.md)**.

## Architecture

Monorepo, deployed as **two Railway services**:

| Service    | Stack                                                        | Domain                 |
| ---------- | ----------------------------------------------------------- | ---------------------- |
| `frontend` | Vite + React 18 + TypeScript, Zustand, Tailwind, `motion`  | alexwakeman.com        |
| `backend`  | FastAPI (Python ≥3.11), slowapi rate-limiting, CORS + origin guard | api.alexwakeman.com    |

- **Tree animation:** raw Canvas 2D, space-colonization growth algorithm (no p5.js/three.js).
- **Scroll:** `motion` (`useScroll`/`useTransform` + `whileInView`) — tree recedes as experience sections reveal.
- **AI Playground:** UI + secure API scaffolded now; the LLM call is a provider-agnostic **stub** to be wired later.
- **Abuse prevention:** per-IP rate limiting (real client IP via `X-Forwarded-For`), strict CORS allowlist, server-side Origin/Referer guard, body-size cap, security headers.

## Local development

```bash
# Backend
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -e ".[dev]"
cp .env.example .env
uvicorn app.main:app --reload --port 8000

# Frontend (separate terminal)
cd frontend
npm install
cp .env.example .env
npm run dev   # http://localhost:5173 (proxies /api -> :8000)
```

See **[PLAN.md](./PLAN.md)** for the full directory layout, build order, and end-to-end verification steps.
