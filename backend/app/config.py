"""Application settings via pydantic-settings v2.

A single ``Settings`` instance is created at import time and shared across the
app (limiter, middleware, factory). Environment is read from ``.env`` in
development and from real environment variables in production (Railway).
"""

from __future__ import annotations

from functools import lru_cache

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    ENVIRONMENT: str = "development"

    # Comma-separated list of allowed frontend origins. Exposed as a parsed
    # list via the ``allowed_origins`` property (keeps env parsing simple and
    # avoids pydantic trying to JSON-decode the CSV string).
    ALLOWED_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"

    # Rate limits in slowapi string form (e.g. "10/minute").
    PLAYGROUND_RATE_LIMIT: str = "10/minute"
    GLOBAL_RATE_LIMIT: str = "60/minute"

    # Hard cap on request body size (bytes); paired with schema max_length.
    MAX_BODY_BYTES: int = 16384

    # Which LLM provider the factory should construct ("stub" for now).
    LLM_PROVIDER: str = "stub"

    # Optional shared rate-limit store; only needed when scaling >1 replica.
    REDIS_URL: str = ""

    @field_validator("REDIS_URL", mode="before")
    @classmethod
    def _clean_redis_url(cls, value: object) -> str:
        """Tolerate the inline comment shipped in ``.env.example``.

        python-dotenv keeps a whitespace-then-``#`` value verbatim, so strip it
        and treat a comment-only value as empty (``memory://`` store).
        """
        if not isinstance(value, str):
            return value  # type: ignore[return-value]
        stripped = value.strip()
        if stripped.startswith("#"):
            return ""
        return stripped

    @property
    def allowed_origins(self) -> list[str]:
        """Parse the CSV ``ALLOWED_ORIGINS`` into a clean list of origins."""
        return [o.strip() for o in self.ALLOWED_ORIGINS.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
