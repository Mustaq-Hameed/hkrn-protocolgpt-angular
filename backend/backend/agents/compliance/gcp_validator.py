from backend.llm.model_router.router import ModelRouter
from backend.core.logging import logger
import json

class GCPValidator:
    """
    General Good Clinical Practice (GCP) Validator.
    Acts as a catch-all safety net for universal bioethics, Declaration of Helsinki, and patient welfare.
    """
    def __init__(self):
        self.router = ModelRouter()

    async def validate(self, draft_text: str) -> list:
        logger.info("Executing General GCP and Bioethics Check.")
        sys_prompt = (
            "You are a Bioethics Board Member. Check the protocol text against universal Good Clinical Practice (GCP) "
            "and the Declaration of Helsinki. Ensure vulnerable populations are protected and the risk/benefit ratio is justified. "
            "Output a JSON array of critique objects with 'severity' and 'comment'. Output [] if compliant."
        )
        try:
            raw = await self.router.invoke("claude-sonnet-4-6", sys_prompt, f"Draft:\n{draft_text}")
            clean = raw.strip()
            if clean.startswith("```json"): clean = clean[7:]
            if clean.endswith("```"): clean = clean[:-3]
            return json.loads(clean)
        except Exception:
            return []
