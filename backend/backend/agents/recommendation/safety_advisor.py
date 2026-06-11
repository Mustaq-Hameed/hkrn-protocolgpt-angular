from backend.llm.model_router.router import ModelRouter
from backend.core.logging import logger

class SafetyAdvisor:
    """
    Expert system for recommending Pharmacovigilance, AE/SAE monitoring, and DLT rules.
    """
    def __init__(self):
        self.router = ModelRouter()

    async def recommend(self, indication: str, context: str) -> str:
        logger.info(f"Generating Safety recommendations for {indication}")
        
        sys_prompt = (
            "You are a Pharmacovigilance Director. Recommend specific safety assessments, "
            "dose-limiting toxicity (DLT) criteria, and adverse event reporting guidelines "
            "standardized for this indication."
        )
        user_prompt = f"Indication: {indication}\n\nEvidence Context:\n{context}"
        
        return await self.router.invoke("claude-opus-4-6", sys_prompt, user_prompt)
