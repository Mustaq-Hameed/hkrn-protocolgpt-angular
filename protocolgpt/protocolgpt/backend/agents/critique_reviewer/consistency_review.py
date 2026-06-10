from backend.llm.model_router.router import ModelRouter
from backend.core.logging import logger
import json

class ConsistencyReviewer:
    """
    Analyzes the drafted section for contradictions against the rest of the generated Protocol.
    For example: Ensure Section 4.0 (Endpoints) doesn't contradict Section 3.0 (Objectives).
    """
    def __init__(self):
        self.router = ModelRouter()

    async def review(self, draft_text: str, protocol_context: str) -> list:
        logger.info("Executing cross-sectional consistency review.")
        
        sys_prompt = (
            "You are a Clinical QA Reviewer. Compare the 'Draft Text' against the 'Existing Protocol'. "
            "Identify any logical contradictions. Output a JSON array of critique objects with 'severity' (MINOR, MAJOR, BLOCKING) "
            "and 'comment' keys. If no contradictions exist, output an empty array []."
        )
        user_prompt = f"Existing Protocol:\n{protocol_context}\n\nDraft Text:\n{draft_text}"
        
        try:
            raw = await self.router.invoke("claude-sonnet-4-6", sys_prompt, user_prompt)
            clean = raw.strip()
            if clean.startswith("```json"): clean = clean[7:]
            if clean.endswith("```"): clean = clean[:-3]
            return json.loads(clean)
        except Exception as e:
            logger.error(f"Consistency review failed: {e}")
            return []
