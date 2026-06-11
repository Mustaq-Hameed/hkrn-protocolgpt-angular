from typing import Generic, TypeVar, Type, Optional, Sequence, Any
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import update, delete

# T is constrained to SQLAlchemy declarative models
T = TypeVar("T")

class BaseRepository(Generic[T]):
    """
    Generic Async SQLAlchemy Repository implementing standard CRUD operations.
    Extended by specific entity repositories.
    """
    def __init__(self, model: Type[T], session: AsyncSession):
        self.model = model
        self.session = session

    async def get_by_id(self, id: UUID) -> Optional[T]:
        """Fetch a single record by its UUID primary key."""
        result = await self.session.execute(
            select(self.model).filter(self.model.id == id)
        )
        return result.scalars().first()

    async def get_all(self, skip: int = 0, limit: int = 100) -> Sequence[T]:
        """Fetch all records with basic pagination."""
        result = await self.session.execute(
            select(self.model).offset(skip).limit(limit)
        )
        return result.scalars().all()

    async def add(self, entity: T) -> T:
        """Add a new entity to the session. Requires flush/commit to persist."""
        self.session.add(entity)
        return entity

    async def update(self, entity: T) -> T:
        """Merge modifications to an existing entity."""
        merged_entity = await self.session.merge(entity)
        return merged_entity

    async def delete(self, id: UUID) -> None:
        """Hard delete a record. (Note: Most entities use soft_delete instead)."""
        await self.session.execute(
            delete(self.model).where(self.model.id == id)
        )
        
    async def soft_delete(self, id: UUID, deleted_by: Optional[UUID] = None) -> None:
        """Toggle the is_deleted flag for entities mixing in SoftDeleteMixin."""
        from datetime import datetime
        await self.session.execute(
            update(self.model)
            .where(self.model.id == id)
            .values(is_deleted=True, deleted_at=datetime.utcnow(), deleted_by=deleted_by)
        )
