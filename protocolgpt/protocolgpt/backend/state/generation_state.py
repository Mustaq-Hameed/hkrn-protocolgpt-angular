from pydantic import BaseModel, Field
from typing import List, Dict, Any
from uuid import UUID

class GenerationState(BaseModel):
    """
    Transient state specifically managed by the Drafting, Retrieval, and Citation Grounding agents.
    Tracks context windows, RAG chunks, and hallucination bounds.
    """
    target_section_id: UUID
    prompt_used: str = ""
    retrieved_chunks: List[Dict[str, Any]] = Field(default_factory=list) # Raw vector RAG results
    draft_content: str = ""
    citations_mapped: int = 0
    
    # EPIC-04: AI Guardrail metric tracking
    confidence_score: float = 0.0
    hallucination_flag: bool = False
