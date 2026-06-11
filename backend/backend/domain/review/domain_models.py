from dataclasses import dataclass
from uuid import UUID
from enum import Enum
from datetime import datetime

# --- Enumerations ---
class ReviewSeverity(str, Enum):
    MINOR = "MINOR"
    MAJOR = "MAJOR"
    BLOCKING = "BLOCKING" # Requires Agent re-generation

# --- Value Objects ---
@dataclass(frozen=True)
class Feedback:
    """Immutable reviewer feedback."""
    comment: str
    suggested_revision: str

# --- Entities ---
@dataclass
class Critique:
    """Entity representing human oversight over AI generation."""
    id: UUID
    protocol_id: UUID
    section_id: UUID
    reviewer_id: UUID
    severity: ReviewSeverity
    feedback: Feedback
    resolved: bool = False

# --- Domain Events ---
@dataclass(frozen=True)
class CritiqueSubmittedEvent:
    critique_id: UUID
    severity: ReviewSeverity
    timestamp: datetime
