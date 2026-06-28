"""Construct the configured LLM provider."""

from __future__ import annotations

from ..config import settings
from .base import LLMProvider
from .stub import StubProvider


def get_provider() -> LLMProvider:
    """Return a provider instance based on ``settings.LLM_PROVIDER``.

    A real provider (AWS Bedrock is the natural future fit) drops in as one
    additional branch here plus its own ``LLMProvider`` subclass.
    """
    provider = settings.LLM_PROVIDER.lower()
    if provider == "stub":
        return StubProvider()
    raise ValueError(f"Unknown LLM_PROVIDER: {settings.LLM_PROVIDER!r}")
