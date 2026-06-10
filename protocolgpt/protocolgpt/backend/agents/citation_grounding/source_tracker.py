from dataclasses import dataclass, field
from typing import Optional
from backend.llm.model_router.router import ModelRouter
from backend.core.logging import logger
import json


@dataclass
class SourceDocument:
    """
    Lightweight representation of a retrieved evidence chunk used for citation
    grounding. Mirrors the shape of an Azure AI Search / corpus chunk so it can
    be passed to the EvidenceLinker for lexical overlap matching.
    """
    id: str
    text: str
    protocol_id: Optional[str] = None
    score: float = field(default=0.0)

    @classmethod
    def from_chunk(cls, chunk: dict) -> "SourceDocument":
        """Build a SourceDocument from a raw retrieval chunk dict."""
        return cls(
            id=str(chunk.get("id", "")),
            text=chunk.get("text", ""),
            protocol_id=chunk.get("protocol_id"),
            score=float(chunk.get("score", 0.0) or 0.0),
        )


class SourceTracker:
    """
    Analyzes the generated draft text and explicitly maps each sentence or claim 
    back to the specific Azure AI Search evidence chunks that support it.
    """
    def __init__(self):
        self.router = ModelRouter()

    async def track(self, draft_text: str, retrieved_chunks: list) -> dict:
        logger.info("Executing LLM semantic tracing to map claims to source chunks.")
        
        # In a real deployment, chunks would be referenced by their UUIDs
        context_str = "\n".join([f"[{i}] {chunk.get('text', '')}" for i, chunk in enumerate(retrieved_chunks)])
        
        sys_prompt = (
            "You are an AI auditor. Your job is to read the Draft Text, and for every sentence or major claim, "
            "identify which Source Document [ID] it came from. Output a valid JSON dictionary mapping "
            "the sentence string to a list of Source Document IDs. If a claim has no source, leave the list empty."
        )
        user_prompt = f"Source Documents:\n{context_str}\n\nDraft Text:\n{draft_text}"
        
        try:
            raw_response = await self.router.invoke("claude-sonnet-4-6", sys_prompt, user_prompt)
            # Strip markdown and load json
            clean_str = raw_response.strip()
            if clean_str.startswith("```json"): clean_str = clean_str[7:]
            if clean_str.endswith("```"): clean_str = clean_str[:-3]
            return json.loads(clean_str)
        except Exception as e:
            logger.error(f"Failed to track sources via LLM: {str(e)}")
            return {}
