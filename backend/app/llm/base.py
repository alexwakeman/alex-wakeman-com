"""Provider-agnostic LLM interface.

The route depends only on these abstractions, so swapping the stub for a real
provider (e.g. AWS Bedrock) is one new subclass + one branch in the factory.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass


@dataclass
class LLMRequest:
    prompt: str


@dataclass
class LLMResponse:
    reply: str
    provider: str
    model: str


class LLMProvider(ABC):
    """Minimal async completion interface."""

    @abstractmethod
    async def complete(self, req: LLMRequest) -> LLMResponse:
        """Produce a completion for ``req``."""
        raise NotImplementedError
