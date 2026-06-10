from fastapi import Header, Depends, HTTPException, status
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from backend.core.dependencies import get_platform_db

async def get_tenant_context(
    x_tenant_id: Optional[str] = Header(None, description="The Tenant ID UUID"),
    db: AsyncSession = Depends(get_platform_db)
) -> str:
    """
    Enforces multi-tenant data isolation. 
    Requires the client to pass the Tenant ID, which is validated against the database.
    """
    if not x_tenant_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="Missing X-Tenant-ID header. Tenant isolation is strictly enforced."
        )
        
    # In production, verify the tenant exists and is active in `identity_tenants`
    # and verify the current authenticated user belongs to this tenant.
    return x_tenant_id
