from sqlalchemy.ext.asyncio import AsyncSession
from backend.core.database import AuthoringSessionLocal
from backend.core.logging import logger

# Import all concrete repositories
from .project_repository import ProjectRepository
from .protocol_repository import ProtocolRepository

class UnitOfWork:
    """
    Asynchronous Unit of Work (UoW) Pattern for the Authoring DB.
    Ensures that multiple repository operations either all succeed or entirely roll back 
    together within a single ACID-compliant database transaction.
    """
    def __init__(self, session_factory=AuthoringSessionLocal):
        self.session_factory = session_factory
        self.session: AsyncSession | None = None
        
        # Repositories
        self.projects: ProjectRepository | None = None
        self.protocols: ProtocolRepository | None = None

    async def __aenter__(self):
        """Called when entering the 'async with' block. Injects the shared session."""
        self.session = self.session_factory()
        
        # Instantiate repositories bound to this exact transaction
        self.projects = ProjectRepository(self.session)
        self.protocols = ProtocolRepository(self.session)
        
        return self

    async def __aexit__(self, exc_type, exc_val, exc_tb):
        """Called when exiting the 'async with' block. Handles auto-rollback on crash."""
        try:
            if exc_type is not None:
                # If an exception was raised inside the block, abort the transaction
                await self.rollback()
                logger.error(f"Transaction aborted due to exception: {str(exc_val)}")
            else:
                # We do NOT auto-commit here to prevent accidental phantom commits.
                # Services must explicitly call await uow.commit().
                pass
        finally:
            await self.session.close()

    async def commit(self):
        """Finalizes the transaction."""
        try:
            await self.session.commit()
        except Exception as e:
            logger.error(f"Database commit failed: {str(e)}")
            await self.session.rollback()
            raise

    async def rollback(self):
        """Reverts all changes since the block started."""
        await self.session.rollback()
