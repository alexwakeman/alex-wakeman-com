"""Health probe — exempt from rate limiting (Railway hits it frequently)."""

from __future__ import annotations

from fastapi import APIRouter

from ..limiter import limiter

router = APIRouter()


@router.get("/api/health")
@limiter.exempt
async def health() -> dict[str, str]:
    return {"status": "ok"}
