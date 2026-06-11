from fastapi import APIRouter, Depends, status
from typing import List
from uuid import UUID
from ..schemas.protocols_schema import ProtocolCreate, ProtocolResponse
from ..dependencies.uow import get_uow
from ..dependencies.auth import get_current_user
from backend.services.protocol_service import ProtocolService
from backend.repositories.unit_of_work import UnitOfWork

router = APIRouter(prefix="/api/v1/protocols", tags=["Protocols"])

@router.post("/", response_model=ProtocolResponse, status_code=status.HTTP_201_CREATED)
async def create_protocol(
    payload: ProtocolCreate, 
    uow: UnitOfWork = Depends(get_uow), 
    user: dict = Depends(get_current_user)
):
    """Initialize a new clinical protocol draft within a project."""
    return await ProtocolService.create_protocol(
        uow=uow, 
        tenant_id=user["tenant_id"], 
        project_id=payload.project_id, 
        template_id=payload.template_id, 
        title=payload.title, 
        indication=payload.indication, 
        user_id=user["user_id"]
    )

@router.get("/project/{project_id}", response_model=List[ProtocolResponse])
async def get_project_protocols(
    project_id: UUID, 
    uow: UnitOfWork = Depends(get_uow), 
    user: dict = Depends(get_current_user)
):
    """Retrieve all protocols under a specific project."""
    # Tenant verification occurs inside the Service Layer for security
    return await ProtocolService.get_project_protocols(uow=uow, project_id=project_id)
