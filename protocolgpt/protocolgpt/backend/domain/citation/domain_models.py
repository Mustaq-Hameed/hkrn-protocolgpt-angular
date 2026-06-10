from dataclasses import dataclass
from uuid import UUID
from enum import Enum
from typing import Optional

# --- Enumerations ---
class ConfidenceLevel(str, Enum):
    HIGH = "HIGH"    # > 0.90
    MEDIUM = "MEDIUM"  # 0.70 - 0.89
    LOW = "LOW"     # < 0.70 (Triggers hallucination flag)

# --- Value Objects ---
@dataclass(frozen=True)
class EvidenceLink:
    """Immutable mapping between generated text and source chunks."""
    source_chunk_id: UUID
    exact_quote: str
    semantic_similarity: float

# --- Entities ---
@dataclass
class Citation:
    """Entity representing a grounded claim in the generated protocol."""
    id: UUID
    section_id: UUID
    generated_sentence: str
    confidence: ConfidenceLevel
    evidence: EvidenceLink

# --- Domain Events ---
@dataclass(frozen=True)
class CitationGeneratedEvent:
    citation_id: UUID
    section_id: UUID
