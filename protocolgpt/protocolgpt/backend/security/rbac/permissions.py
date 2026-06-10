from typing import List, Callable
from fastapi import Depends, HTTPException, status
from backend.security.authentication.jwt_handler import verify_jwt

def require_permissions(required_permissions: List[str]) -> Callable:
    """
    Dependency factory to enforce granular permissions (e.g., 'protocol:approve').
    """
    def permission_checker(payload: dict = Depends(verify_jwt)) -> dict:
        # Extract scoped permissions (scp claim in Azure AD)
        scopes = payload.get("scp", "").split(" ")
        
        has_access = all(perm in scopes for perm in required_permissions)
        if not has_access:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN, 
                detail=f"Access denied. Missing required permissions: {required_permissions}"
            )
        return payload
        
    return permission_checker
