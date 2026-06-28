"""Per-IP rate limiter (slowapi).

Behind Railway's proxy the real client IP arrives in ``X-Forwarded-For``. We
read the leftmost entry (the original client) and fall back to slowapi's
``get_remote_address`` for direct connections. This MUST be paired with
uvicorn ``--proxy-headers --forwarded-allow-ips='*'`` so the forwarded headers
are trusted.
"""

from __future__ import annotations

from slowapi import Limiter
from slowapi.util import get_remote_address
from starlette.requests import Request

from .config import settings


def client_ip_key(request: Request) -> str:
    """Resolve the real client IP for rate-limit bucketing."""
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        # Leftmost address is the original client.
        client = forwarded.split(",")[0].strip()
        if client:
            return client
    return get_remote_address(request)


limiter = Limiter(
    key_func=client_ip_key,
    default_limits=[settings.GLOBAL_RATE_LIMIT],
    storage_uri=settings.REDIS_URL or "memory://",
    headers_enabled=True,
)
