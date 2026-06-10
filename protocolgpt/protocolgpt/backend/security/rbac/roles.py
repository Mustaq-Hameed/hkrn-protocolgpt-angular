from typing import List, Callable
from fastapi import Depends, HTTPException, status
from backend.security.authentication.jwt_handler import verify_jwt

def require_roles(allowed_roles: List[str]) -> Callable:
    """
    Dependency factory to enforce Role-Based Access Control (RBAC).
    Checks if the user's token contains any of the required roles.
    """
    def role_checker(payload: dict = Depends(verify_jwt)) -> dict:
        # Extract roles from Azure AD 'roles' claim or Keycloak 'realm_access.roles'
        user_roles = payload.get("roles", [])
        if "realm_access" in payload:
            user_roles.extend(payload["realm_access"].get("roles", []))
            
        has_access = any(role in allowed_roles for role in user_roles)
        if not has_access:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN, 
                detail=f"Access denied. Requires one of the following roles: {allowed_roles}"
            )
        return payload
        
    return role_checker
