from uuid import UUID
from typing import Sequence
from backend.repositories.unit_of_work import UnitOfWork
from database.authoring_db.models import Project
from backend.core.logging import logger

class ProjectService:
    """
    Business logic for managing Authoring Projects (EPIC-03).
    Strictly isolated by tenant boundaries.
    """
    
    @staticmethod
    async def create_project(uow: UnitOfWork, tenant_id: UUID, name: str, description: str, user_id: UUID) -> Project:
        logger.info(f"Creating project '{name}' for tenant {tenant_id}")
        
        async with uow:
            # Domain rule: Prevent duplicate project names within the same tenant
            existing = await uow.projects.get_by_name(name=name, tenant_id=tenant_id)
            if existing:
                raise ValueError(f"A project named '{name}' already exists.")
                
            project = Project(
                tenant_id=tenant_id,
                name=name,
                description=description
            )
            # Injecting audit context (21 CFR Part 11)
            project.created_by = user_id 
            project.updated_by = user_id
            
            await uow.projects.add(project)
            await uow.commit()
            return project

    @staticmethod
    async def get_tenant_projects(uow: UnitOfWork, tenant_id: UUID) -> Sequence[Project]:
        async with uow:
            return await uow.projects.get_by_tenant(tenant_id=tenant_id)
