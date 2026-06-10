from backend.llm.model_router.router import ModelRouter
from backend.core.logging import logger

class EligibilityAdvisor:
    """
    Expert system for recommending Inclusion and Exclusion criteria.
    """
    def __init__(self):
        self.router = ModelRouter()

    async def recommend(self, indication: str, context: str) -> str:
        logger.info(f"Generating Eligibility recommendations for {indication}")
        
        sys_prompt = (
            "You are an expert Medical Writer. Draft highly specific Inclusion and Exclusion criteria. "
            "Prioritize patient safety and explicitly note laboratory thresholds (e.g., AST/ALT levels, eGFR) "
            "commonly required for this indication."
        )
        user_prompt = f"Indication: {indication}\n\nEvidence Context:\n{context}"
        
        return await self.router.invoke("claude-opus-4-6", sys_prompt, user_prompt)
