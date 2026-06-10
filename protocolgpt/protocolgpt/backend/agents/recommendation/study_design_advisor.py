from backend.llm.model_router.router import ModelRouter
from backend.core.logging import logger

class StudyDesignAdvisor:
    """
    Expert system for recommending Trial Design (e.g. Double-blind, Randomized, Placebo-controlled, Adaptive).
    """
    def __init__(self):
        self.router = ModelRouter()

    async def recommend(self, indication: str, context: str) -> str:
        logger.info(f"Generating Study Design recommendations for {indication}")
        
        sys_prompt = (
            "You are an expert Clinical Trial Architect with 20 years of experience. "
            "Based on the provided corpus evidence, recommend the optimal clinical trial design "
            "(including phase, blinding, randomization, and control types) for the target indication."
        )
        user_prompt = f"Indication: {indication}\n\nEvidence Context:\n{context}"
        
        # Heavy reasoning model
        return await self.router.invoke("claude-opus-4-6", sys_prompt, user_prompt)
