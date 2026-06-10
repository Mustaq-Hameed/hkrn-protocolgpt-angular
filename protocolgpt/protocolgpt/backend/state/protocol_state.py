from pydantic import BaseModel, Field
from typing import List, Optional
from uuid import UUID

class SectionState(BaseModel):
    """Represents the transient state of an individual protocol section during agent manipulation."""
    section_id: UUID
    title: str
    content: str = ""
    is_locked: bool = False
    locked_by: Optional[UUID] = None

class ProtocolState(BaseModel):
    """
    The core artifact state passed between Microsoft Agent Framework (MAF) nodes.
    Easily serializable to JSON for state persistence and checkpointing.
    """
    protocol_id: UUID
    project_id: UUID
    tenant_id: UUID
    title: str
    indication: str
    status: str = "DRAFT"
    sections: List[SectionState] = Field(default_factory=list)
