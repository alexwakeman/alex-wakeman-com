"""FastAPI application factory.

Middleware is added **inner → outer**: Starlette runs the last-added
middleware outermost, so ``CORSMiddleware`` is added last to ensure CORS
headers attach even to 4xx/5xx responses produced by the inner guards.

    request flow (outer → inner):
      CORSMiddleware
        → SecurityHeadersMiddleware
          → BodySizeLimitMiddleware
            → OriginGuardMiddleware
              → SlowAPIMiddleware
                → route
"""

from __future__ import annotations

from fastapi import FastAPI
from slowapi.errors import RateLimitExceeded
from slowapi.middleware import SlowAPIMiddleware
from starlette.middleware.cors import CORSMiddleware

from .config import settings
from .limiter import limiter
from .middleware.body_size import BodySizeLimitMiddleware
from .middleware.origin_guard import OriginGuardMiddleware
from .middleware.security_headers import SecurityHeadersMiddleware
from .routes import health, playground
from slowapi import _rate_limit_exceeded_handler


def create_app() -> FastAPI:
    app = FastAPI(title="alexwakeman.com API", version="0.1.0")

    # Limiter must live on app.state for slowapi's middleware + handler.
    app.state.limiter = limiter
    app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

    # --- Middleware: added inner → outer ---
    app.add_middleware(SlowAPIMiddleware)
    app.add_middleware(OriginGuardMiddleware)
    app.add_middleware(BodySizeLimitMiddleware, max_bytes=settings.MAX_BODY_BYTES)
    app.add_middleware(SecurityHeadersMiddleware)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.allowed_origins,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type"],
        allow_credentials=False,
    )

    # --- Routes ---
    app.include_router(health.router)
    app.include_router(playground.router)

    return app


app = create_app()
