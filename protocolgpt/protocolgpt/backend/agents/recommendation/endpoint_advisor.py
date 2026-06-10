from backend.llm.model_router.router import ModelRouter
from backend.core.logging import logger

class EndpointAdvisor:
    """
    Expert system for recommending Primary, Secondary, and Exploratory clinical endpoints.
    """
    def __init__(self):
        self.router = ModelRouter()

    async def recommend(self, indication: str, context: str) -> str:
        logger.info(f"Generating Endpoint recommendations for {indication}")
        
        sys_prompt = (
            "You are a Senior Medical Director. Based on historical successful trials in the corpus, "
            "recommend the primary and secondary endpoints. Clearly distinguish between efficacy and safety endpoints."
        )
        user_prompt = f"Indication: {indication}\n\nEvidence Context:\n{context}"
        
        return await self.router.invoke("claude-opus-4-6", sys_prompt, user_prompt)
