from dataclasses import dataclass
from uuid import UUID
from enum import Enum

class TemplateType(str, Enum):
    ICH_M11 = "ICH_M11"
    NIH_FDA = "NIH_FDA"
    CUSTOM = "CUSTOM"

@dataclass
class Template:
    """EPIC-02: Clinical Trial Template Entity."""
    id: UUID
    tenant_id: UUID
    name: str
    template_type: TemplateType
    is_standard: bool
