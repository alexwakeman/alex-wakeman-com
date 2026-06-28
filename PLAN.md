# alexwakeman.com — Portfolio + AI Playground

## Context

Alex Wakeman wants a new personal homepage at **alexwakeman.com** that serves as a portfolio promoting his consultancy (**Corevo Systems Limited**) plus an **AI Playground** section. The directory `/Users/alex/Projects/alex-wakeman-com` is currently empty (greenfield).

The overarching theme is **nature — plants and trees** (software/knowledge as organically growing trees; tree/graph data structures as "beautiful"). The hero features a **2D Canvas animation of a digital tree** that starts as a thin sapling and grows organically in a loop. As the user scrolls, the tree recedes (fade/scale/parallax) while condensed experience sections animate into view.

The app is a **monorepo** (React+TypeScript frontend, Python backend) deployed as **two Railway services**. The backend must prevent abuse (rate-limiting/DDoS) and reject calls from outside the configured frontend origin.

### Locked decisions (from clarifying Q&A)
- **AI Playground:** scaffold the section UI + secure backend API now; the AI demo is a **stub** behind a provider-agnostic LLM abstraction (no real LLM calls yet).
- **LLM provider:** decide later → thin provider-agnostic interface + stub implementation.
- **Tree render:** **raw Canvas 2D** (no p5.js/three.js), organic growth via **space-colonization** algorithm.
- **Deployment:** **two Railway services** — static frontend (alexwakeman.com) + FastAPI backend (api.alexwakeman.com).
- **Cursive font:** **Dancing Script** (hero name + accent headings), self-hosted via `@fontsource`.
- **Contact:** mailto (`wakemana@gmail.com`) + LinkedIn link. No contact form / no backend involvement.
- **Analytics:** **Google Analytics** via build-time `VITE_GA_ID` (same pattern as the user's `pierre-review` site).

### Conventions to follow (from the user's existing repos)
- Frontend template: `/Users/alex/Projects/claude-plan-graph/frontend` — Vite 5 + React 18.3 + TS 5.6 (strict), Zustand 5, Tailwind 3 + PostCSS. Build = `tsc --noEmit && vite build`. Reuse its `tsconfig.json`, `vite.config.ts` (incl. `/api` dev proxy), `tailwind.config.js`, `postcss.config.js`, and `src/api/client.ts` request wrapper.
- Canvas pattern: `/Users/alex/Projects/spirograph/src/components/Spirograph.jsx` — `canvasRef`/`animationRef`/`stateRef`, `requestAnimationFrame` loop, `cancelAnimationFrame` cleanup, DPR scaling.
- Backend template: `/Users/alex/Projects/claude-journal/backend` — `pyproject.toml` + setuptools, Python ≥3.11, `CORSMiddleware`, lifespan. Larger structure ref: `/Users/alex/Projects/planning-validation/api` (`config.py`, `routes/`, `services/`).
- Railway template: `/Users/alex/Projects/pierre-review` — `railway.json` (`builder: DOCKERFILE`, `healthcheckPath`, `restartPolicyType: ON_FAILURE`, `restartPolicyMaxRetries: 10`), multi-stage Dockerfile, build-time `ARG VITE_*` → `ENV` pattern, `.dockerignore`. (No Python Railway config and no rate-limiting exist in any repo yet — both net-new.)

---

## Directory tree

```
alex-wakeman-com/
├── README.md                       # what/why, local run, two-service deploy map
├── .gitignore                      # node_modules, dist, .venv, __pycache__, .env, .DS_Store
├── .env.example                    # documents both services' vars (reference)
│
├── frontend/
│   ├── Dockerfile                  # node build → caddy serve
│   ├── Caddyfile                   # SPA fallback + gzip + security headers + {$PORT}
│   ├── railway.json                # DOCKERFILE builder, healthcheck "/"
│   ├── .dockerignore
│   ├── .env.example                # VITE_API_BASE_URL, VITE_GA_ID
│   ├── package.json  tsconfig.json  vite.config.ts  tailwind.config.js  postcss.config.js
│   ├── index.html                  # GA snippet gated on VITE_GA_ID
│   └── src/
│       ├── main.tsx                # mounts App, imports index.css + @fontsource fonts
│       ├── App.tsx                 # section composition
│       ├── index.css               # @tailwind layers + :root nature palette vars
│       ├── vite-env.d.ts           # ImportMetaEnv types
│       ├── analytics.ts            # initGA(VITE_GA_ID) no-op if unset
│       ├── api/client.ts           # typed fetch wrapper (from cpg) using VITE_API_BASE_URL
│       ├── state/playgroundStore.ts# zustand: input, reply, loading, error, send()
│       ├── tree/                   # PURE logic, no React/DOM
│       │   ├── types.ts  rng.ts  palette.ts  growth.ts  render.ts
│       ├── components/
│       │   ├── TreeCanvas.tsx      # canvas + rAF + DPR + ResizeObserver + cleanup
│       │   ├── Hero.tsx            # heroRef + useScroll; cursive name + sticky TreeCanvas
│       │   ├── Section.tsx         # motion.section whileInView reveal wrapper
│       │   ├── Services.tsx        # Corevo Systems pitch (3 pillars)
│       │   ├── ExperienceTimeline.tsx  ExperienceItem.tsx
│       │   ├── Playground.tsx      # AI scaffold UI (uses playgroundStore)
│       │   ├── Contact.tsx         # mailto + LinkedIn
│       │   └── Nav.tsx             # minimal anchor nav (optional)
│       └── content/
│           ├── experience.ts       # CV data array
│           └── copy.ts             # hero tagline + services copy
│
└── backend/
    ├── Dockerfile                  # python:3.12-slim, pip install ., uvicorn --proxy-headers
    ├── railway.json                # DOCKERFILE builder, healthcheck "/api/health"
    ├── .dockerignore
    ├── .env.example                # ALLOWED_ORIGINS, ENVIRONMENT, rate limits, LLM_PROVIDER
    ├── pyproject.toml
    └── app/
        ├── __init__.py  main.py  config.py  limiter.py  schemas.py
        ├── middleware/  origin_guard.py  body_size.py  security_headers.py
        ├── routes/      health.py  playground.py
        └── llm/         base.py  stub.py  factory.py
```

**Railway monorepo note:** one Git repo, two Railway services, each with **Root Directory** = `frontend` / `backend` (dashboard config, not code) so each reads its own `railway.json`/`Dockerfile`. Document in README.

---

## Backend — FastAPI + abuse prevention (the core security ask)

**`pyproject.toml`** (claude-journal style): deps `fastapi>=0.115`, `uvicorn[standard]>=0.32`, `pydantic>=2.9`, `pydantic-settings>=2.5`, `slowapi>=0.1.9`; optional extras `redis` (`redis>=5.0`) and `dev` (`pytest`, `httpx`); `[tool.setuptools.packages.find] include = ["app*"]`.

**`config.py`** — `Settings(BaseSettings)` (pydantic-settings v2, `SettingsConfigDict(env_file=".env", extra="ignore")`): `ENVIRONMENT`, `ALLOWED_ORIGINS` (CSV → `allowed_origins` list property), `PLAYGROUND_RATE_LIMIT`, `GLOBAL_RATE_LIMIT`, `MAX_BODY_BYTES`, `LLM_PROVIDER`, optional `REDIS_URL`.

**`limiter.py`** — slowapi `Limiter` with a custom `key_func` that reads the real client IP from `X-Forwarded-For` (leftmost), falling back to `get_remote_address`; `default_limits=[GLOBAL_RATE_LIMIT]`, `storage_uri=REDIS_URL or "memory://"`, `headers_enabled=True`. **Pair with** uvicorn `--proxy-headers --forwarded-allow-ips='*'` so proxy headers are honored behind Railway.

**`main.py`** — `create_app()` app factory. Middleware added **inner→outer** (Starlette applies last-added outermost):
1. `SlowAPIMiddleware` (global default limit)
2. `OriginGuardMiddleware`
3. `BodySizeLimitMiddleware(max_bytes=MAX_BODY_BYTES)`
4. `SecurityHeadersMiddleware`
5. `CORSMiddleware` (outermost, so headers attach to 4xx/5xx too): `allow_origins=settings.allowed_origins`, methods `GET/POST/OPTIONS`, `allow_headers=["Content-Type"]`, `allow_credentials=False`.
Register `RateLimitExceeded` handler; `include_router(health, playground)`.

**`middleware/origin_guard.py`** — the real (non-browser) boundary, since CORS is browser-only. For `/api/*` (except `OPTIONS` preflight and `/api/health`): derive source from `Origin` (or parsed `Referer`); if not in `allowed_origins` → **403**. Honest caveat: Origin/Referer are spoofable by non-browser clients → this is **defense-in-depth + rate limiting, not authentication**. Sufficient for the stub; when a real costed LLM lands, add a server-issued token / Turnstile.

**`middleware/body_size.py`** — reject `Content-Length > MAX_BODY_BYTES` with **413** (plus schema `max_length` on the prompt field). **`middleware/security_headers.py`** — `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Cache-Control: no-store`.

**`llm/`** (provider-agnostic, stub now):
- `base.py`: `LLMRequest`, `LLMResponse` dataclasses + `LLMProvider` ABC with `async complete(req) -> LLMResponse`.
- `stub.py`: `StubProvider` returns a placeholder echo.
- `factory.py`: `get_provider()` switches on `settings.LLM_PROVIDER` (`"stub"` → `StubProvider`). A real provider (AWS Bedrock is the natural future fit per his CV) drops in as one subclass + one branch.

**`routes/health.py`** — `GET /api/health`, `@limiter.exempt` (Railway probes it). **`routes/playground.py`** — `POST /api/playground`, `@limiter.limit(PLAYGROUND_RATE_LIMIT)` (param must be named `request`), validates `PlaygroundRequest(prompt: Field(min_length=1, max_length=2000))`, calls `get_provider().complete(...)`, returns `PlaygroundResponse(reply, provider, model)`.

**`backend/Dockerfile`** — `python:3.12-slim`; `pip install .` from `pyproject.toml`; `CMD uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000} --proxy-headers --forwarded-allow-ips='*'`.

**`backend/.env.example`**:
```
ENVIRONMENT=development
ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
# prod: https://alexwakeman.com,https://www.alexwakeman.com
PLAYGROUND_RATE_LIMIT=10/minute
GLOBAL_RATE_LIMIT=60/minute
MAX_BODY_BYTES=16384
LLM_PROVIDER=stub
REDIS_URL=        # only if scaling >1 replica (shared rate-limit store)
```

---

## Frontend — tree canvas, scroll experience, content

### Tree growth — space colonization (raw Canvas 2D, pure TS in `src/tree/`)
Chosen over recursive L-system because space colonization grows branches toward scattered attractors with natural competition → genuinely organic, non-repeating crowns. Growth logic is **separated from rendering**.
- `rng.ts`: seeded `mulberry32` (reproducible trees; resize doesn't reshuffle).
- `growth.ts` (pure): scatter ~250–400 attractors in an upward crown ellipse; seed a short trunk (the "sapling" start); iterate (~60–120 steps) — each node moves toward averaged nearby-attractor directions + slight upward bias + RNG jitter, spawning a child; kill attractors within `killDistance`. Post-pass thickness via **Da Vinci rule** (`parent = sqrt(Σ child²)`) for natural taper. Output `TreeSkeleton { nodes, leafAnchors, bounds }`, computed once per mount/resize.
- `render.ts`: `draw(ctx, skeleton, t, palette)` — branches as tapered round-cap strokes with bark→canopy gradient; foliage as layered translucent circles at leaf anchors.
- **Animation:** skeleton precomputed; a scalar `t: 0→1` over ~9–12s drives a **reveal in birth order** (frontier segment interpolates parent→child for organic unfurling); foliage fades/scales in over the last ~30%; subtle per-leaf sine sway. Hold ~1.5s at `t=1`, then reset with a **new seed** (each loop is a slightly different tree). Respect `prefers-reduced-motion` (render final tree statically).

**`TreeCanvas.tsx`** (mirrors `Spirograph.jsx`, upgraded): refs `canvasRef`/`rafRef`/`stateRef`; setup effect sets `canvas.width = cssW*dpr`, `ctx.scale(dpr,dpr)` for retina; `ResizeObserver` (debounced) rebuilds skeleton; `animate(ts)` advances `t`, `clearRect`, `draw`, loops; cleanup `cancelAnimationFrame` + `observer.disconnect()`.

### Scroll experience — `motion` (renamed Framer Motion, import `motion/react`)
Chosen over a hand-rolled IntersectionObserver because we need **both** continuous scroll-linked coupling (`useScroll`/`useTransform`) **and** discrete reveal-on-enter (`whileInView`) — one maintained dependency beats reintroducing manual scroll math.
- Hero is tall (~150vh); `TreeCanvas` sits in a `position: sticky; top:0; height:100vh` wrapper so it pins during the hero band.
- `const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start','end start'] })`; map to `treeOpacity 1→0`, `treeScale 1→1.12`, `treeY 0→-80` and apply on a `motion.div` wrapping the canvas (growth rAF runs independently — clean separation).
- `Section.tsx`: `motion.section initial={{opacity:0,y:40}} whileInView={{opacity:1,y:0}} viewport={{once:true, amount:0.3}}`.

### Component tree & state
`App → Nav · Hero(→TreeCanvas) · Services · ExperienceTimeline(→ExperienceItem[]) · Playground · Contact`.
- **Zustand** (`playgroundStore.ts`): Playground async state only (`input/reply/loading/error` + `send()` calling `api.playground()`) — mirrors cpg's `graphStore` async-action style.
- Everything else local state / motion values (scroll progress stays in Hero; not in Zustand).
- `api/client.ts`: reuse cpg's typed `request<T>` + `ApiClientError`, prefix paths with `import.meta.env.VITE_API_BASE_URL` (default `''`). Dev uses Vite `/api` proxy → `http://127.0.0.1:8000`; prod sets `VITE_API_BASE_URL=https://api.alexwakeman.com`.

### Fonts, palette, analytics
- Fonts self-hosted via `@fontsource`: **Dancing Script** (`font-display`, hero name + accent headings), **Cormorant Garamond** (serif headings), **Inter** (body), **JetBrains Mono** (Playground I/O). Imported in `main.tsx`; Tailwind `fontFamily` maps `display/serif/sans/mono`.
- Nature palette as `:root` CSS vars, mirrored into Tailwind `colors` **and** `tree/palette.ts` (single source so canvas + DOM match): bark `#4A3728`/`#6B4F3A`; canopy `#2F5D3A`/`#4C8B5B`/`#8FBF7F`/`#C9E4B8`; background parchment `#F5F1E6`/`#EAE3D2`; bloom accent `#D9A441`; ink `#1F2A24`.
- **Google Analytics:** `index.html` includes the gtag snippet gated on `VITE_GA_ID`; `analytics.ts` `initGA()` is a no-op when unset. `VITE_GA_ID` passed as a Docker build `ARG`→`ENV` (pierre-review pattern). CSP must allow GA (see Caddyfile note).

---

## Content

**`content/experience.ts`** — array of `{ company, role, period, summary, highlights[], tech[] }`, condensed (last ~10 yrs):
1. **UK Home Office — Engineering Lead** (Oct 2020–Present): lead 8 engineers; end-to-end data-analytics pipelines/APIs/UIs for counter-terrorism; 10× PostgreSQL perf; Java Spring Boot → Python FastAPI migration; RAG API on AWS Bedrock; GOV.UK React. Tech: Python, PostgreSQL, Kafka, Docker/Kubernetes, AWS, React.
2. **Capital One — Senior Software Engineer** (Nov 2019–Jun 2020): threat-modelling web app for banking security. Tech: React/Redux-Saga, Python FastAPI/SQLAlchemy, CI/CD on AWS.
3. **Ministry of Justice — Software Engineer** (Sep 2018–Nov 2019): public online divorce service. Tech: Node/Express, Java Spring Boot, Azure Kubernetes.
4. **UK Home Office (Border Force) — Full-stack Developer** (Dec 2017–Sep 2018): Angular rewrite; high-throughput event processing. Tech: Angular, Java Spring Boot, Apache Camel, RabbitMQ.
5. **Close Brothers Finance — Lead Developer** (Jul 2017–Dec 2017): led offshore team; e-signature credit agreements. Tech: Node, Angular, React, Kubernetes.
6. **YouView TV — Full-stack Developer** (Dec 2015–Sep 2016): TypeScript APIs over digital-TV hardware. Tech: NodeJS, RxJS.

**`content/copy.ts`**:
- Hero name "Alex Wakeman" (Dancing Script) + tagline: *"Engineering leader, architect, and full-stack + AI consultant."*
- Services summary (promotes **Corevo Systems Limited**): *"Through Corevo Systems Limited, I help teams design and ship resilient, well-architected software — from data pipelines and APIs to modern web front-ends and pragmatic AI integration. A decade leading engineering across UK government and finance, now available for technical leadership, architecture, and full-stack/AI consulting."*
- Three pillars: **Technical Leadership** · **Architecture & Platform** · **Full-stack & AI Delivery**.
- Contact: `mailto:wakemana@gmail.com` + LinkedIn button (*URL to be supplied — placeholder until confirmed*).

---

## Deployment (Railway — two services)

- **Frontend service** (Root Directory `frontend`): multi-stage `Dockerfile` — `node:22` build (`npm ci`; `ARG VITE_API_BASE_URL` + `ARG VITE_GA_ID` → `ENV` so Vite inlines them; `npm run build`) → `caddy:2-alpine` serving `/srv`. `Caddyfile`: `:{$PORT}`, `auto_https off`, `try_files {path} /index.html`, `encode gzip zstd`, security headers, immutable cache on `/assets/*`, and a **CSP** with `connect-src 'self' https://api.alexwakeman.com https://www.google-analytics.com` and `script-src 'self' https://www.googletagmanager.com` (GA), `font-src 'self'` (self-hosted fonts). `railway.json` healthcheck `/`. Set `VITE_API_BASE_URL=https://api.alexwakeman.com` and `VITE_GA_ID` as **service variables** (needed at build time).
- **Backend service** (Root Directory `backend`): `railway.json` healthcheck `/api/health`. Service vars: `ENVIRONMENT=production`, `ALLOWED_ORIGINS=https://alexwakeman.com,https://www.alexwakeman.com`, rate limits, `LLM_PROVIDER=stub`.
- **Domains:** apex + `www` → frontend; `api.alexwakeman.com` → backend (add the DNS records Railway issues).

---

## Build order
1. Root scaffolding (`README.md`, `.gitignore`, `.env.example`).
2. **Backend first** (frontend depends on its contract): `pyproject.toml` → `config.py` → `schemas.py` → `llm/` → `limiter.py` → `middleware/` → `routes/` → `main.py` → `Dockerfile`/`railway.json`/`.dockerignore`/`.env.example`.
3. Frontend scaffolding (copy cpg configs; add `motion`, `zustand`, `@fontsource/*`): `package.json`, `tsconfig.json`, `vite.config.ts` (with `/api` proxy), `tailwind.config.js`, `postcss.config.js`, `index.html`, `index.css`, `main.tsx`, `vite-env.d.ts`, `analytics.ts`.
4. Tree engine (pure): `types.ts` → `rng.ts` → `palette.ts` → `growth.ts` → `render.ts`.
5. `TreeCanvas.tsx`.
6. `content/experience.ts`, `content/copy.ts`.
7. `state/playgroundStore.ts` + `api/client.ts`.
8. Sections (`Section`, `Hero`, `Services`, `ExperienceTimeline`/`ExperienceItem`, `Playground`, `Contact`, `Nav`) → compose `App.tsx`.
9. Frontend `Dockerfile`, `Caddyfile`, `railway.json`, `.dockerignore`, `.env.example`.
10. Railway: create project + two services (root dirs), set service vars, attach domains.

---

## Verification (end-to-end)

**Local:** backend — `pip install -e ".[dev]"`, copy `.env.example`→`.env`, `uvicorn app.main:app --reload --port 8000`. Frontend — `npm install`, `npm run dev` → http://localhost:5173 (Vite proxies `/api` to 8000).

**Rate limiting:** loop 15× `POST /api/playground` (with `Origin: http://localhost:5173`) → first `PLAYGROUND_RATE_LIMIT` return 200, then **429** with `Retry-After`/`X-RateLimit-*`. Hammer `/api/health` → always 200 (exempt).

**CORS (browser boundary):** `OPTIONS /api/playground` with `Origin: https://evil.com` → **no** `Access-Control-Allow-Origin`; with `Origin: http://localhost:5173` → ACAO present.

**Origin guard (non-browser boundary):** `POST /api/playground` with `Origin: https://evil.com` → **403**; with allowed origin → 200 stub reply; with no Origin → 403. Body >16KB → 413; prompt >2000 chars → 422.

**Frontend behavior:** tree grows from sapling and loops; scrolling fades/scales/parallaxes the tree while sections reveal; Playground returns the stub echo; Network tab shows calls to the configured API base; GA fires only when `VITE_GA_ID` set.

**Containers:** `npm run build` passes strict `tsc --noEmit`; `docker build` both; run frontend `-e PORT=8080` → `curl /` 200 + SPA fallback; run backend `-e PORT=8000 -e ALLOWED_ORIGINS=...` → `curl /api/health` 200.

**Post-deploy (Railway):** temporarily echo `X-Forwarded-For` and confirm distinct client IPs bucket separately — validates the `key_func` against Railway's actual XFF format before relying on per-IP limits.

---

## Operational notes / follow-ups
- **LinkedIn URL** needs to be supplied (placeholder until then).
- **In-memory rate-limit store** resets on redeploy and isn't shared across replicas — fine for a single instance; set `REDIS_URL` if the backend ever scales horizontally.
- **Origin guard** is defense-in-depth, not auth — revisit (server token / Turnstile) when a real costed LLM is wired in.
- **Railway Root Directory** for each service is dashboard config, set manually at service creation.
- **GA measurement ID** required as `VITE_GA_ID` (omit locally to disable).
