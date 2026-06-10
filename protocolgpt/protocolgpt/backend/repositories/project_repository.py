from typing import Sequence
from uuid import UUID
from sqlalchemy.future import select
from sqlalchemy.ext.asyncio import AsyncSession
from .base_repository import BaseRepository
from database.authoring_db.models import Project

class ProjectRepository(BaseRepository[Project]):
    """Repository specifically for managing Project entities."""
    
    def __init__(self, session: AsyncSession):
        super().__init__(Project, session)

    async def get_by_tenant(self, tenant_id: UUID, skip: int = 0, limit: int = 100) -> Sequence[Project]:
        """Fetches active projects exclusively for a specific tenant boundary."""
        result = await self.session.execute(
            select(Project)
            .where(Project.tenant_id == tenant_id)
            .where(Project.is_deleted == False)
            .offset(skip)
            .limit(limit)
        )
        return result.scalars().all()
        
    async def get_by_name(self, name: str, tenant_id: UUID) -> Project | None:
        """Look up a project by exact name within a tenant."""
        result = await self.session.execute(
            select(Project)
            .where(Project.tenant_id == tenant_id)
            .where(Project.name == name)
            .where(Project.is_deleted == False)
        )
        return result.scalars().first()
