from pydantic import BaseModel, Field
from typing import List
from uuid import UUID

class CritiqueItem(BaseModel):
    """A granular issue identified either by a human reviewer or the CritiqueReviewer Agent."""
    severity: str # MINOR, MAJOR, BLOCKING
    comment: str
    suggested_revision: str = ""
    resolved: bool = False

class ReviewState(BaseModel):
    """
    State managed by the Critique Reviewer and Compliance agents.
    If critiques are severe, the MAF router will bounce the graph back to the Drafting state.
    """
    section_id: UUID
    reviewer_id: UUID
    critiques: List[CritiqueItem] = Field(default_factory=list)
    compliance_passed: bool = False
    is_approved: bool = False
