# CLAUDE.md — build guidance for agents

This repo is **greenfield**. Your job is to build it according to **[PLAN.md](./PLAN.md)**, which is the authoritative spec (architecture, directory tree, file-by-file responsibilities, abuse-prevention design, tree-growth algorithm, deployment, and verification).

## Read this first
- **PLAN.md is the source of truth.** Follow its directory tree, build order, and verification section.
- **Local-path caveat:** PLAN.md cites the owner's *other local repos* (e.g. `/Users/alex/Projects/claude-plan-graph`, `spirograph`, `claude-journal`, `pierre-review`) as the conventions these patterns came from. **Those paths do not exist in this repo or a cloud sandbox — do not try to read them.** The concrete specifics you need (Dockerfiles, `railway.json`, `Caddyfile`, slowapi setup, Vite/TS/Tailwind config shapes, the typed fetch client) are already written inline in PLAN.md. Where a detail isn't spelled out, use current best practices for the named library.

## Stack (summary)
- **Frontend** (`frontend/`): Vite + React 18 + TypeScript (strict), Zustand, Tailwind CSS, `motion` (formerly framer-motion), `@fontsource` (Dancing Script / Cormorant Garamond / Inter / JetBrains Mono). Tree = raw Canvas 2D (space colonization). GA via build-time `VITE_GA_ID`.
- **Backend** (`backend/`): FastAPI, Python ≥3.11, `pyproject.toml` + setuptools, `pydantic-settings`, `slowapi`. Security: per-IP rate limiting (real IP from `X-Forwarded-For`), strict CORS allowlist, server-side Origin/Referer guard, body-size cap, security headers. LLM behind a provider-agnostic interface with a **stub** implementation (no real LLM calls yet).
- **Deploy:** two Railway services (frontend served by Caddy; backend by uvicorn), each with its own `Dockerfile` + `railway.json`. Two-origin setup makes the CORS/origin restriction meaningful.

## Suggested build order
Follow **PLAN.md → "Build order"** (backend contract first, then frontend scaffolding, tree engine, components, then Docker/Railway). Build incrementally and keep `tsc --noEmit` (frontend) and the backend importable at each step.

## Verifying your work
Use **PLAN.md → "Verification (end-to-end)"**:
- Backend: rate-limit returns `429` after the per-route limit; `/api/health` is exempt; Origin guard returns `403` for disallowed/missing Origin (test with `curl`); body >16KB → `413`; prompt >2000 chars → `422`.
- Frontend: `npm run build` passes strict TypeScript; tree grows from a sapling and loops; scrolling fades/parallaxes the tree while sections reveal; Playground returns the stub echo.

## Workflow notes
- `main` is the trunk. For substantial work prefer a feature branch + PR; small scaffolding commits to `main` are fine for the initial bring-up.
- **Never commit secrets.** `.env` is gitignored; only `.env.example` files (no real keys) belong in the repo.
- Keep new code consistent with the conventions described in PLAN.md (functional React components with hooks, pure tree logic separated from rendering, FastAPI app-factory + middleware layering).

## Open follow-ups (from PLAN.md)
- LinkedIn URL for the Contact section is a placeholder — leave a clearly marked `TODO` until supplied.
- `VITE_GA_ID` (GA measurement id) and the production env vars are set in the Railway dashboard, not committed.
