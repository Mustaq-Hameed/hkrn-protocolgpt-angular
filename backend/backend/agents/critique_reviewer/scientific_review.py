from backend.llm.model_router.router import ModelRouter
from backend.core.logging import logger
import json

class ScientificReviewer:
    """
    Acts as a Senior Medical Director evaluating the clinical soundness of the text.
    Flags unrealistic dosing, unsafe trial designs, or medically unsound claims.
    """
    def __init__(self):
        self.router = ModelRouter()

    async def review(self, draft_text: str) -> list:
        logger.info("Executing scientific validity review.")
        
        sys_prompt = (
            "You are a Senior Medical Director. Review the provided clinical trial draft. "
            "Flag any medically unsound claims, unsafe trial designs, or unrealistic dosing schedules. "
            "Output a JSON array of critique objects with 'severity' (MINOR, MAJOR, BLOCKING) "
            "and 'comment'. If medically sound, output []."
        )
        user_prompt = f"Draft Text:\n{draft_text}"
        
        try:
            raw = await self.router.invoke("claude-opus-4-6", sys_prompt, user_prompt)
            clean = raw.strip()
            if clean.startswith("```json"): clean = clean[7:]
            if clean.endswith("```"): clean = clean[:-3]
            return json.loads(clean)
        except Exception as e:
            logger.error(f"Scientific review failed: {e}")
            return []
