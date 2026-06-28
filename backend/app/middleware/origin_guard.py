"""Server-side Origin/Referer guard.

CORS is a *browser* boundary — it does nothing against curl or other
non-browser clients. This middleware enforces the same allowlist server-side
for every ``/api/*`` request (except CORS preflight and the health probe).

Honest caveat: ``Origin``/``Referer`` are spoofable by non-browser clients, so
this is **defense-in-depth + rate limiting, not authentication**. It's
sufficient for the stub; when a real costed LLM lands, add a server-issued
token / Turnstile.
"""

from __future__ import annotations

from urllib.parse import urlsplit

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse

from ..config import settings

# Paths under /api that are exempt from the origin check.
_EXEMPT_PATHS = {"/api/health"}


class OriginGuardMiddleware(BaseHTTPMiddleware):
    def __init__(self, app) -> None:
        super().__init__(app)
        self._allowed = set(settings.allowed_origins)

    async def dispatch(self, request: Request, call_next):
        path = request.url.path

        # Only guard the API surface.
        if not path.startswith("/api/"):
            return await call_next(request)

        # Let CORS preflight through (CORSMiddleware handles it) and exempt
        # the health probe so Railway can reach it without an Origin.
        if request.method == "OPTIONS" or path in _EXEMPT_PATHS:
            return await call_next(request)

        source = self._request_source(request)
        if source is None or source not in self._allowed:
            return JSONResponse(
                status_code=403,
                content={"detail": "Origin not allowed"},
            )

        return await call_next(request)

    @staticmethod
    def _request_source(request: Request) -> str | None:
        """Derive the request's origin from ``Origin`` or parsed ``Referer``."""
        origin = request.headers.get("origin")
        if origin:
            return origin

        referer = request.headers.get("referer")
        if referer:
            parts = urlsplit(referer)
            if parts.scheme and parts.netloc:
                return f"{parts.scheme}://{parts.netloc}"

        return None
