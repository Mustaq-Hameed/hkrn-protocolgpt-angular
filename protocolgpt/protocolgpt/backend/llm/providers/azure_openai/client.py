import os
from openai import AsyncAzureOpenAI
from tenacity import retry, stop_after_attempt, wait_exponential
from backend.core.logging import logger

class AzureOpenAIProvider:
    """Integration with Microsoft Azure OpenAI Service (GPT-4o, GPT-3.5)."""
    
    def __init__(self):
        self.client = AsyncAzureOpenAI(
            azure_endpoint=os.getenv("AZURE_OPENAI_ENDPOINT", ""),
            api_key=os.getenv("AZURE_OPENAI_API_KEY", ""),
            api_version="2024-02-01"
        )

    @retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=10))
    async def generate(self, deployment_name: str, messages: list, max_tokens: int = 4000) -> str:
        logger.info(f"Routing request to Azure OpenAI SDK. Deployment: {deployment_name}")
        
        response = await self.client.chat.completions.create(
            model=deployment_name, # Azure maps model to the deployment name
            messages=messages,
            max_tokens=max_tokens
        )
        
        logger.info(f"Azure OpenAI completion finished. Tokens used: {response.usage.total_tokens}")
        return response.choices[0].message.content
