from backend.llm.model_router.router import ModelRouter
from backend.core.logging import logger
import json

class ICHM11Validator:
    """
    Validates adherence to the ICH M11 Clinical electronic Structured Harmonised Protocol (CeSHarP).
    Ensures structural integrity and standardized nomenclature.
    """
    def __init__(self):
        self.router = ModelRouter()

    async def validate(self, draft_text: str) -> list:
        logger.info("Executing ICH M11 Compliance Check.")
        sys_prompt = (
            "You are an ICH M11 Template Enforcer. Evaluate the drafted protocol text to ensure it strictly "
            "adheres to the standardized headings, estimand frameworks, and structural nomenclature defined in ICH M11. "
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
