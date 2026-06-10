from dataclasses import dataclass
from uuid import UUID
from enum import Enum
from datetime import datetime

# --- Enumerations ---
class SignatureMeaning(str, Enum):
    AUTHORSHIP = "AUTHORSHIP"
    REVIEW = "REVIEW"
    APPROVAL = "APPROVAL"

# --- Value Objects ---
@dataclass(frozen=True)
class ESignatureManifest:
    """21 CFR Part 11 compliant digital manifestation."""
    printed_name: str
    date_time: datetime
    meaning: SignatureMeaning

# --- Entities ---
@dataclass
class ApprovalSignature:
    """Entity enforcing Part 11 cryptographic intent."""
    id: UUID
    protocol_version_id: UUID
    user_id: UUID
    manifest: ESignatureManifest
    mfa_verified: bool

# --- Domain Events ---
@dataclass(frozen=True)
class ProtocolApprovedEvent:
    protocol_id: UUID
    version_id: UUID
    timestamp: datetime
