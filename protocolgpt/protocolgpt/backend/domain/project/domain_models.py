from dataclasses import dataclass
from datetime import datetime
from uuid import UUID
from enum import Enum
from typing import Optional

# --- Enumerations ---
class ProjectStatus(str, Enum):
    DRAFT = "DRAFT"
    ACTIVE = "ACTIVE"
    ARCHIVED = "ARCHIVED"

# --- Value Objects ---
@dataclass(frozen=True)
class ProjectMetadata:
    """Immutable value object containing non-identity metadata."""
    sponsor_name: str
    therapeutic_area: str
    target_enrollment: int

# --- Entities ---
@dataclass
class Project:
    """Core domain entity representing a clinical trial project."""
    id: UUID
    tenant_id: UUID
    name: str
    status: ProjectStatus
    metadata: Optional[ProjectMetadata] = None

# --- Domain Events ---
@dataclass(frozen=True)
class ProjectCreatedEvent:
    event_id: UUID
    project_id: UUID
    tenant_id: UUID
    timestamp: datetime
