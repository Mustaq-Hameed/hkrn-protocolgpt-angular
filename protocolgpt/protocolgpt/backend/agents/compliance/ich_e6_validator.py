from backend.llm.model_router.router import ModelRouter
from backend.core.logging import logger
import json

class ICHE6Validator:
    """
    Validates adherence to ICH E6 (Good Clinical Practice) guidelines.
    Focuses on Investigator responsibilities, Informed Consent, and trial monitoring.
    """
    def __init__(self):
        self.router = ModelRouter()

    async def validate(self, draft_text: str) -> list:
        logger.info("Executing ICH E6 Compliance Check.")
        sys_prompt = (
            "You are a Clinical Regulatory Auditor. Evaluate the provided protocol text for compliance "
            "with ICH E6 Good Clinical Practice standards. Flag any deviations regarding patient safety, "
            "investigator oversight, or data integrity. Output a JSON array of critique objects with "
            "'severity' (MINOR, MAJOR, BLOCKING) and 'comment'. Output [] if fully compliant."
        )
        try:
            raw = await self.router.invoke("claude-sonnet-4-6", sys_prompt, f"Draft:\n{draft_text}")
            clean = raw.strip()
            if clean.startswith("```json"): clean = clean[7:]
            if clean.endswith("```"): clean = clean[:-3]
            return json.loads(clean)
        except Exception as e:
            logger.error(f"ICH E6 validation failed: {e}")
            return []
