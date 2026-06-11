from typing import Sequence
from uuid import UUID
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession
from .base_repository import BaseRepository
from database.authoring_db.models import Protocol

class ProtocolRepository(BaseRepository[Protocol]):
    """Repository specifically for managing Protocol entities."""
    
    def __init__(self, session: AsyncSession):
        super().__init__(Protocol, session)

    async def get_by_project(self, project_id: UUID) -> Sequence[Protocol]:
        """Fetch all active protocols belonging to a specific project."""
        result = await self.session.execute(
            select(Protocol)
            .where(Protocol.project_id == project_id)
            .where(Protocol.is_deleted == False)
        )
        return result.scalars().all()
        
    async def get_by_status(self, tenant_id: UUID, status: str) -> Sequence[Protocol]:
        """Filter protocols by workflow status (DRAFT, REVIEW, APPROVED)."""
        result = await self.session.execute(
            select(Protocol)
            .where(Protocol.tenant_id == tenant_id)
            .where(Protocol.status == status)
            .where(Protocol.is_deleted == False)
        )
        return result.scalars().all()
