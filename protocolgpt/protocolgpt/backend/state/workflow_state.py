from pydantic import BaseModel, Field
from typing import List, Optional, Any
from uuid import UUID
from datetime import datetime

class WorkflowState(BaseModel):
    """
    The overarching state machine for the MAF orchestrator.
    This tracks the exact position of the workflow across all 9 agents,
    enabling pause, resume, and robust checkpoint support.
    """
    workflow_id: UUID
    tenant_id: UUID
    current_agent: str
    next_agent: Optional[str] = None
    iteration_count: int = 0
    max_iterations: int = 5
    errors: List[str] = Field(default_factory=list)
    is_completed: bool = False
    last_updated: datetime = Field(default_factory=datetime.utcnow)
    
    # Nested representation of the underlying artifact
    protocol_context_id: Optional[UUID] = None
