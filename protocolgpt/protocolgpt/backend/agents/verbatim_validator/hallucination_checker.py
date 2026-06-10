from backend.llm.model_router.router import ModelRouter
from backend.core.logging import logger
import json

class HallucinationChecker:
    """
    Uses a highly constrained LLM to perform a final 'Spell Check' for clinical entity 
    hallucinations (e.g., Drug Names, Concomitant Medications, Adverse Event definitions).
    """
    def __init__(self):
        self.router = ModelRouter()

    async def check(self, draft_text: str, retrieved_chunks: list) -> list:
        logger.info("Executing Semantic Hallucination Check via LLM.")
        
        context_str = "\n".join([chunk.get("text", "") for chunk in retrieved_chunks])
        
        sys_prompt = (
            "You are a strict QA Compliance Officer. Compare the Draft Text against the Source Text. "
            "Flag any drug names, dosages, or clinical conditions mentioned in the Draft that do NOT appear in the Source. "
            "Output a JSON array of strings containing the exact violations. If none, output an empty array []."
        )
        user_prompt = f"Source Text:\n{context_str}\n\nDraft Text:\n{draft_text}"
        
        try:
            raw_response = await self.router.invoke("claude-sonnet-4-6", sys_prompt, user_prompt)
            clean_str = raw_response.strip()
            if clean_str.startswith("```json"): clean_str = clean_str[7:]
            if clean_str.endswith("```"): clean_str = clean_str[:-3]
            return json.loads(clean_str)
        except Exception as e:
            logger.error(f"Semantic hallucination check failed: {e}")
            return []
