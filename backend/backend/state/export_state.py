from pydantic import BaseModel
from typing import Optional
from uuid import UUID

class ExportState(BaseModel):
    """
    State managing the final assembly and formatting of the protocol 
    for regulatory submission (e.g., DOCX / PDF formats).
    """
    protocol_version_id: UUID
    export_format: str # 'DOCX', 'PDF', 'XML'
    status: str = "PENDING"  # PENDING, GENERATING, SUCCESS, FAILED
    blob_url: Optional[str] = None
    error_message: Optional[str] = None
