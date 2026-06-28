"""Request/response schemas for the API surface."""

from __future__ import annotations

from pydantic import BaseModel, Field


class PlaygroundRequest(BaseModel):
    """Body for ``POST /api/playground``.

    ``max_length`` is a second line of defence behind the body-size middleware:
    it guarantees a 422 for over-long prompts even if the raw body slips under
    ``MAX_BODY_BYTES``.
    """

    prompt: str = Field(..., min_length=1, max_length=2000)


class PlaygroundResponse(BaseModel):
    reply: str
    provider: str
    model: str
