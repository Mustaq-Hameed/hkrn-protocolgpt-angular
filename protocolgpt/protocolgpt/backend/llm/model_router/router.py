from typing import Dict, Any
import time
from backend.core.logging import logger
from backend.llm.providers.claude.client import ClaudeProvider
from backend.llm.providers.azure_openai.client import AzureOpenAIProvider
from backend.llm.providers.openai.client import OpenAIProvider
from backend.llm.prompt_builder.builder import PromptBuilder

class ModelRouter:
    """
    Central hub routing inference requests to the correct underlying provider SDK 
    based on the requested model tier. Logs telemetry for Analytics DB.
    """
    def __init__(self):
        self._claude = None
        self._azure = None
        self._openai = None
        
    @property
    def claude(self):
        if not self._claude:
            self._claude = ClaudeProvider()
        return self._claude

    @property
    def azure(self):
        if not self._azure:
            self._azure = AzureOpenAIProvider()
        return self._azure

    @property
    def openai(self):
        if not self._openai:
            self._openai = OpenAIProvider()
        return self._openai
        
    async def invoke(self, model_identifier: str, system_prompt: str, user_prompt: str, max_tokens: int = 4000) -> str:
        """Routes the prompt and records telemetry."""
        messages = PromptBuilder.build_messages(system_prompt, user_prompt)
        start_time = time.time()
        result = ""
        
        try:
            if "claude" in model_identifier.lower():
                result = await self.claude.generate(model_identifier, system_prompt, messages, max_tokens)
            elif "gpt" in model_identifier.lower() and "azure" in model_identifier.lower():
                # E.g., 'azure-gpt-4o'
                deployment = model_identifier.replace("azure-", "")
                result = await self.azure.generate(deployment, messages, max_tokens)
            else:
                result = await self.openai.generate(model_identifier, messages, max_tokens)
                
        except Exception as e:
            logger.error(f"Inference failure for model {model_identifier}: {str(e)}")
            raise
            
        latency = time.time() - start_time
        logger.info(f"LLM Routing successful. Latency: {latency:.2f}s")
        return result
