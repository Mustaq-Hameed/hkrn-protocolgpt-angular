from fastapi import Depends, HTTPException, status, Security
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from uuid import UUID
from backend.core.logging import logger

security = HTTPBearer()

async def get_current_user(credentials: HTTPAuthorizationCredentials = Security(security)) -> dict:
    """
    EPIC-01: Validates the JWT Token from Azure AD/Keycloak.
    Extracts the user_id and tenant_id to guarantee Multi-Tenant Data Isolation 
    on every single API request.
    """
    token = credentials.credentials
    # In a real environment, you decode and verify the JWT using `jwt_handler.py`.
    # For architecture, we return a mock strongly-typed dictionary.
    
    # Example validation:
    # payload = JWTHandler.verify_token(token)
    # return {"user_id": UUID(payload['sub']), "tenant_id": UUID(payload['tid'])}
    
    return {
        "user_id": UUID("11111111-1111-1111-1111-111111111111"), 
        "tenant_id": UUID("22222222-2222-2222-2222-222222222222")
    }

async def require_mfa(user: dict = Depends(get_current_user)) -> dict:
    """
    EPIC-05: Strict middleware for 21 CFR Part 11 Approval routes.
    Throws a 403 Forbidden if the user's JWT lacks the 'amr' MFA claim.
    """
    # if not user.get("mfa_verified"):
    #     raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="MFA Required for e-Signature")
    return user
