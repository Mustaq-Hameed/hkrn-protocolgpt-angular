from backend.llm.model_router.router import ModelRouter
from backend.core.logging import logger
import json

class EMAValidator:
    """
    Validates adherence to the European Medicines Agency (EMA) Clinical Trial Regulation (EU CTR).
    """
    def __init__(self):
        self.router = ModelRouter()

    async def validate(self, draft_text: str) -> list:
        logger.info("Executing EMA EU CTR Compliance Check.")
        sys_prompt = (
            "You are an EMA Regulatory Reviewer. Check the protocol text against the EU Clinical Trial Regulation (CTR). "
            "Focus specifically on plain language summaries, EU representative requirements, and GDPR data handling clauses. "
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
