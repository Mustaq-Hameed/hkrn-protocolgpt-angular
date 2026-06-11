from backend.llm.model_router.router import ModelRouter
from backend.core.logging import logger

class VisitScheduler:
    """Extracts and sequences the core clinical visits (e.g., Screening, Baseline, Follow-up)."""
    def __init__(self):
        self.router = ModelRouter()

    async def schedule_visits(self, context: str) -> str:
        logger.info("Extracting visit schedule from evidence context.")
        
        sys_prompt = "You are a Clinical Data Manager. Extract the exact sequence of clinical visits from the text. Return a JSON array of visits."
        user_prompt = f"Extract from this context:\n{context}"
        
        return await self.router.invoke("claude-sonnet-4-6", sys_prompt, user_prompt)
