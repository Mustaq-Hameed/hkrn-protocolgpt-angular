from dataclasses import dataclass, field
from uuid import UUID
from enum import Enum
from typing import List

# --- Enumerations ---
class VisitType(str, Enum):
    SCREENING = "SCREENING"
    BASELINE = "BASELINE"
    TREATMENT = "TREATMENT"
    FOLLOW_UP = "FOLLOW_UP"

# --- Value Objects ---
@dataclass(frozen=True)
class Assessment:
    """An immutable clinical procedure."""
    name: str
    is_mandatory: bool
    loinc_code: str | None = None

@dataclass(frozen=True)
class VisitWindow:
    """Time boundaries for scheduling."""
    target_day: int
    plus_minus_days: int

# --- Entities ---
@dataclass
class Visit:
    """Entity representing a specific clinical encounter."""
    id: UUID
    type: VisitType
    window: VisitWindow
    assessments: List[Assessment] = field(default_factory=list)

@dataclass
class ScheduleOfActivities:
    """Aggregate Root for the complex SoA matrix."""
    id: UUID
    protocol_id: UUID
    visits: List[Visit] = field(default_factory=list)

# --- Domain Events ---
@dataclass(frozen=True)
class SoAGeneratedEvent:
    soa_id: UUID
    protocol_id: UUID
