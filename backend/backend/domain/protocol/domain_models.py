from dataclasses import dataclass, field
from datetime import datetime
from uuid import UUID
from enum import Enum
from typing import List, Optional

# --- Enumerations ---
class ProtocolPhase(str, Enum):
    PHASE_1 = "PHASE_1"
    PHASE_2 = "PHASE_2"
    PHASE_3 = "PHASE_3"
    PHASE_4 = "PHASE_4"

# --- Value Objects ---
@dataclass(frozen=True)
class Indication:
    """Immutable representation of a disease target."""
    primary_disease: str
    meddra_code: Optional[str]
    is_rare_disease: bool

# --- Entities ---
@dataclass
class Section:
    """Granular piece of a protocol (e.g. Objectives)."""
    id: UUID
    title: str
    content: str
    sequence_order: int

@dataclass
class Protocol:
    """Core domain entity containing sections."""
    id: UUID
    project_id: UUID
    title: str
    phase: ProtocolPhase
    indication: Indication
    sections: List[Section] = field(default_factory=list)

# --- Domain Events ---
@dataclass(frozen=True)
class ProtocolDraftedEvent:
    protocol_id: UUID
    timestamp: datetime
