from dataclasses import dataclass, field
from uuid import UUID
from enum import Enum
from typing import List

# --- Enumerations ---
class RegulatoryFramework(str, Enum):
    ICH_E6 = "ICH_E6"
    ICH_M11 = "ICH_M11"
    FDA_21CFR = "FDA_21CFR"
    EMA_GDPR = "EMA_GDPR"

# --- Value Objects ---
@dataclass(frozen=True)
class RuleViolation:
    """Immutable violation details."""
    framework: RegulatoryFramework
    rule_id: str
    description: str
    is_critical: bool

# --- Entities ---
@dataclass
class ComplianceReport:
    """Aggregate entity storing validation run results."""
    id: UUID
    protocol_version_id: UUID
    passed: bool
    violations: List[RuleViolation] = field(default_factory=list)

# --- Domain Events ---
@dataclass(frozen=True)
class ComplianceCheckFailedEvent:
    report_id: UUID
    critical_violations_count: int
