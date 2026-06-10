import os
from openai import AsyncOpenAI
from tenacity import retry, stop_after_attempt, wait_exponential
from backend.core.logging import logger

class OpenAIProvider:
    """Fallback integration with standard OpenAI API."""
    
    def __init__(self):
        self.client = AsyncOpenAI(api_key=os.getenv("OPENAI_API_KEY"))

    @retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=10))
    async def generate(self, model: str, messages: list, max_tokens: int = 4000) -> str:
        logger.info(f"Routing request to standard OpenAI SDK. Model: {model}")
        
        response = await self.client.chat.completions.create(
            model=model,
            messages=messages,
            max_tokens=max_tokens
        )
        
        logger.info(f"OpenAI completion finished. Tokens used: {response.usage.total_tokens}")
        return response.choices[0].message.content
