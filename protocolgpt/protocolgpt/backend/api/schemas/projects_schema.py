from pydantic import BaseModel, Field, ConfigDict
from uuid import UUID

class ProjectCreate(BaseModel):
    name: str = Field(..., min_length=3, max_length=255)
    description: str = ""

class ProjectResponse(BaseModel):
    id: UUID
    name: str
    description: str
    
    # Required for Pydantic V2 to parse SQLAlchemy ORM objects
    model_config = ConfigDict(from_attributes=True)
