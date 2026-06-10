from backend.repositories.unit_of_work import UnitOfWork

async def get_uow() -> UnitOfWork:
    """
    FastAPI Dependency yielding the UnitOfWork.
    This ensures that every API request gets a completely isolated, 
    thread-safe database transaction context.
    """
    return UnitOfWork()
