from pydantic import BaseModel, Field, ConfigDict
from uuid import UUID

class ProtocolCreate(BaseModel):
    project_id: UUID
    template_id: UUID
    title: str = Field(..., min_length=5, max_length=500)
    indication: str = Field(..., min_length=2, max_length=255)

class ProtocolResponse(BaseModel):
    id: UUID
    project_id: UUID
    title: str
    indication: str
    status: str
    
    model_config = ConfigDict(from_attributes=True)
