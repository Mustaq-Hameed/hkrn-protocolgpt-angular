import os
from typing import Dict

from agent_framework_anthropic import AnthropicClient

from backend.core.logging import logger

# Map logical tier names to the environment variables that hold the concrete
# Claude model identifiers (see .env: CLAUDE_MODEL_HEAVY / MEDIUM / LIGHT).
_TIER_ENV: Dict[str, str] = {
    "opus": "CLAUDE_MODEL_HEAVY",
    "heavy": "CLAUDE_MODEL_HEAVY",
    "sonnet": "CLAUDE_MODEL_MEDIUM",
    "medium": "CLAUDE_MODEL_MEDIUM",
    "haiku": "CLAUDE_MODEL_LIGHT",
    "light": "CLAUDE_MODEL_LIGHT",
}

# Sensible fallbacks if the environment variables are not set.
_TIER_DEFAULT: Dict[str, str] = {
    "CLAUDE_MODEL_HEAVY": "claude-opus-4-6",
    "CLAUDE_MODEL_MEDIUM": "claude-sonnet-4-6",
    "CLAUDE_MODEL_LIGHT": "claude-haiku-4-5-20251001",
}


class ClaudeModelHub:
    """
    Central factory for Microsoft Agent Framework (MAF) compatible Claude chat
    clients. Resolves a logical tier ("opus" / "sonnet" / "haiku") to the
    configured model identifier and returns an ``AnthropicClient`` that MAF
    ``Agent`` instances can consume directly.
    """

    def __init__(self, api_key: str | None = None):
        self._api_key = api_key or os.getenv("ANTHROPIC_API_KEY")
        self._clients: Dict[str, AnthropicClient] = {}

    def resolve_model(self, model_tier: str) -> str:
        """Resolve a logical tier to a concrete Claude model identifier."""
        env_var = _TIER_ENV.get(model_tier.lower())
        if env_var is None:
            logger.warning(
                f"Unknown Claude model tier '{model_tier}'. Falling back to the light tier."
            )
            env_var = "CLAUDE_MODEL_LIGHT"
        return os.getenv(env_var) or _TIER_DEFAULT[env_var]

    def get_client(self, model_tier: str = "haiku") -> AnthropicClient:
        """
        Return (and cache) a MAF Anthropic chat client for the given tier.
        """
        model = self.resolve_model(model_tier)
        if model not in self._clients:
            logger.info(f"Initializing Claude MAF client for tier '{model_tier}' -> {model}")
            self._clients[model] = AnthropicClient(api_key=self._api_key, model=model)
        return self._clients[model]
