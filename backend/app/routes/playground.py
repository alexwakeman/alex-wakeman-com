"""AI Playground route — per-route rate limited, calls the stub provider."""

from __future__ import annotations

from fastapi import APIRouter, Request, Response

from ..config import settings
from ..limiter import limiter
from ..llm.base import LLMRequest
from ..llm.factory import get_provider
from ..schemas import PlaygroundRequest, PlaygroundResponse

router = APIRouter()


@router.post("/api/playground", response_model=PlaygroundResponse)
@limiter.limit(settings.PLAYGROUND_RATE_LIMIT)
async def playground(
    request: Request, response: Response, body: PlaygroundRequest
) -> PlaygroundResponse:
    # `request` is required by slowapi's decorator (it inspects it for the
    # rate-limit key); `response` lets slowapi inject X-RateLimit-* headers;
    # `body` carries the validated payload.
    provider = get_provider()
    result = await provider.complete(LLMRequest(prompt=body.prompt))
    return PlaygroundResponse(
        reply=result.reply,
        provider=result.provider,
        model=result.model,
    )
