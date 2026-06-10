from pydantic import BaseModel, Field
from typing import List
from uuid import UUID
from datetime import datetime

class ESignatureState(BaseModel):
    """Transient state capturing the exact moment of a Part 11 signature."""
    user_id: UUID
    printed_name: str
    meaning: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    mfa_verified: bool

class ApprovalState(BaseModel):
    """
    EPIC-05: State tracking the 21 CFR Part 11 e-Signature collection process.
    """
    protocol_version_id: UUID
    required_signatures: int = 1
    collected_signatures: List[ESignatureState] = Field(default_factory=list)
    
    @property
    def is_fully_approved(self) -> bool:
        return len(self.collected_signatures) >= self.required_signatures
