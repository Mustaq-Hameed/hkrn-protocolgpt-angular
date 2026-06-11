from dataclasses import dataclass
from uuid import UUID
from enum import Enum
from typing import Dict, Any

# --- Enumerations ---
class DocumentType(str, Enum):
    HISTORICAL_PROTOCOL = "HISTORICAL_PROTOCOL"
    FDA_GUIDANCE = "FDA_GUIDANCE"
    EMA_GUIDANCE = "EMA_GUIDANCE"
    PUBMED_ARTICLE = "PUBMED_ARTICLE"

# --- Value Objects ---
@dataclass(frozen=True)
class SourceMetadata:
    """Immutable data regarding origin."""
    author: str
    publication_year: int
    url: str
    confidence_score: float

# --- Entities ---
@dataclass
class DocumentChunk:
    """A vector-ready segment of text."""
    id: UUID
    document_type: DocumentType
    raw_text: str
    metadata: SourceMetadata
    
# --- Domain Events ---
@dataclass(frozen=True)
class CorpusIngestedEvent:
    chunk_ids: list[UUID]
    ingested_by: UUID
