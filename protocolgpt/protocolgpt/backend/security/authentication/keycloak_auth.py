from fastapi import Depends, HTTPException, status
from .jwt_handler import verify_jwt

def validate_keycloak_token(payload: dict = Depends(verify_jwt)) -> dict:
    """Strictly validates claims specific to Keycloak tokens."""
    
    # Keycloak typically maps roles inside resource_access or realm_access
    if "realm_access" not in payload:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid Keycloak token format")
        
    return payload
