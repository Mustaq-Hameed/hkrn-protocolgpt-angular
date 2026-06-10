from fastapi import APIRouter, Depends, status
from typing import List
from ..schemas.projects_schema import ProjectCreate, ProjectResponse
from ..dependencies.uow import get_uow
from ..dependencies.auth import get_current_user
from backend.services.project_service import ProjectService
from backend.repositories.unit_of_work import UnitOfWork

router = APIRouter(prefix="/api/v1/projects", tags=["Projects"])

@router.post("/", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
async def create_project(
    payload: ProjectCreate, 
    uow: UnitOfWork = Depends(get_uow), 
    user: dict = Depends(get_current_user)
):
    """Create a new authoring workspace. Isolated by Tenant ID."""
    return await ProjectService.create_project(
        uow=uow, 
        tenant_id=user["tenant_id"], 
        name=payload.name, 
        description=payload.description, 
        user_id=user["user_id"]
    )

@router.get("/", response_model=List[ProjectResponse])
async def get_projects(
    uow: UnitOfWork = Depends(get_uow), 
    user: dict = Depends(get_current_user)
):
    """Retrieve all projects belonging to the authenticated tenant."""
    return await ProjectService.get_tenant_projects(uow=uow, tenant_id=user["tenant_id"])
