"""Stub LLM provider — echoes the prompt back.

No real model is called yet; this lets the frontend Playground and the full
abuse-prevention stack be built and verified end-to-end before any costed LLM
is wired in.
"""

from __future__ import annotations

from .base import LLMProvider, LLMRequest, LLMResponse


class StubProvider(LLMProvider):
    provider_name = "stub"
    model_name = "echo-1"

    async def complete(self, req: LLMRequest) -> LLMResponse:
        reply = (
            "🌱 (stub) You said: "
            f"{req.prompt}\n\n"
            "A real model isn't wired in yet — this echo confirms the secure "
            "API path works end-to-end."
        )
        return LLMResponse(
            reply=reply,
            provider=self.provider_name,
            model=self.model_name,
        )
