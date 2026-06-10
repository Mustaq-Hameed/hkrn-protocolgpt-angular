from backend.llm.model_router.router import ModelRouter
from backend.core.logging import logger
import json

class GapAnalyzer:
    """
    Validates the draft against the strict Regulatory Guidance constraints.
    Checks if the Drafter Agent simply 'forgot' to include mandatory template sections.
    """
    def __init__(self):
        self.router = ModelRouter()

    async def analyze(self, draft_text: str, guidance: str) -> list:
        logger.info("Executing regulatory guidance gap analysis.")
        
        sys_prompt = (
            "You are a Regulatory Affairs Officer. Check if the 'Draft Text' completely satisfies "
            "every requirement listed in the 'Regulatory Guidance'. If the text omits required elements, "
            "output a JSON array of critique objects with 'severity' (BLOCKING) and 'comment'. "
            "If fully satisfied, output []."
        )
        user_prompt = f"Regulatory Guidance:\n{guidance}\n\nDraft Text:\n{draft_text}"
        
        try:
            raw = await self.router.invoke("claude-sonnet-4-6", sys_prompt, user_prompt)
            clean = raw.strip()
            if clean.startswith("```json"): clean = clean[7:]
            if clean.endswith("```"): clean = clean[:-3]
            return json.loads(clean)
        except Exception as e:
            logger.error(f"Gap analysis failed: {e}")
            return []
