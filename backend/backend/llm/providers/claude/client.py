import os
from anthropic import AsyncAnthropic
from tenacity import retry, stop_after_attempt, wait_exponential
from backend.core.logging import logger

from backend.security.keyvault.azure_keyvault import KeyVaultService

class ClaudeProvider:
    """Integration with Anthropic's Claude 3 Models (Opus, Sonnet, Haiku)."""
    
    def __init__(self):
        self.client = None
        self.kv_service = KeyVaultService()

    @retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=10))
    async def generate(self, model: str, system: str, messages: list, max_tokens: int = 4000) -> str:
        if not self.client:
            skip_kv = os.getenv("SKIP_KEYVAULT", "false").lower() == "true"
            
            if skip_kv:
                logger.info("SKIP_KEYVAULT is true. Reading Anthropic API Key from environment.")
                api_key = os.getenv("ANTHROPIC_API_KEY")
                if not api_key:
                    raise ValueError("ANTHROPIC_API_KEY is not set in .env!")
            else:
                logger.info("Fetching Claude API Key from Azure Key Vault...")
                api_key = await self.kv_service.get_secret("protocol-claude-api-key")
                
            self.client = AsyncAnthropic(
                api_key=api_key,
                base_url="https://api.anthropic.com/"
            )
            
        logger.info(f"Routing request to Claude via Anthropic SDK. Model: {model}")
        
        # Format messages for Anthropic (remove system from list, pass as kwarg)
        user_messages = [m for m in messages if m["role"] != "system"]
        
        response = await self.client.messages.create(
            model=model,
            system=system,
            messages=user_messages,
            max_tokens=max_tokens
        )
        
        # Telemetry hook placeholder
        logger.info(f"Claude completion finished. Tokens used: {response.usage.input_tokens} in / {response.usage.output_tokens} out")
        
        return response.content[0].text
