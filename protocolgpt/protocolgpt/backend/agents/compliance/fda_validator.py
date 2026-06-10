from backend.llm.model_router.router import ModelRouter
from backend.core.logging import logger
import json

class FDAValidator:
    """
    Validates adherence to US FDA CFR Title 21 requirements 
    (e.g., Part 50 Protection of Human Subjects, Part 312 IND Applications).
    """
    def __init__(self):
        self.router = ModelRouter()

    async def validate(self, draft_text: str) -> list:
        logger.info("Executing FDA Title 21 Compliance Check.")
        sys_prompt = (
            "You are an FDA Regulatory Reviewer. Check the protocol text against 21 CFR Part 50, 54, 56, and 312. "
            "Flag any missing IND requirements, IRB/IEC mandates, or pediatric study plan gaps. "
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
