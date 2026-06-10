from uuid import UUID
from typing import Sequence
from backend.repositories.unit_of_work import UnitOfWork
from database.authoring_db.models import Protocol, ProtocolVersion
from backend.core.logging import logger

class ProtocolService:
    """
    Business logic for Protocol Lifecycle Management.
    """
    
    @staticmethod
    async def create_protocol(
        uow: UnitOfWork, 
        tenant_id: UUID, 
        project_id: UUID, 
        template_id: UUID, 
        title: str, 
        indication: str,
        user_id: UUID
    ) -> Protocol:
        logger.info(f"Creating protocol '{title}' under project {project_id}")
        
        async with uow:
            # 1. Validate project exists and belongs to tenant
            project = await uow.projects.get_by_id(project_id)
            if not project or project.tenant_id != tenant_id:
                raise ValueError("Project not found or access denied.")
                
            # 2. Create base Protocol record
            protocol = Protocol(
                tenant_id=tenant_id,
                project_id=project_id,
                template_id=template_id,
                title=title,
                indication=indication,
                status="DRAFT"
            )
            protocol.created_by = user_id
            
            # 3. Create initial Version 1
            version = ProtocolVersion(
                tenant_id=tenant_id,
                version_number=1
            )
            # The relationship to protocol will be established via DB foreign keys after flush
            
            await uow.protocols.add(protocol)
            # Note: A real implementation would add the version to a ProtocolVersionRepository here
            
            await uow.commit()
            return protocol

    @staticmethod
    async def get_project_protocols(uow: UnitOfWork, project_id: UUID) -> Sequence[Protocol]:
        async with uow:
            return await uow.protocols.get_by_project(project_id=project_id)
