from fastapi import Depends, HTTPException, status
from .jwt_handler import verify_jwt
from backend.core.settings import get_settings

def validate_azure_ad_token(payload: dict = Depends(verify_jwt)) -> dict:
    """Strictly validates claims specific to Azure AD v2.0 tokens."""
    settings = get_settings()
    
    # Verify Issuer
    issuer = payload.get("iss", "")
    if "sts.windows.net" not in issuer and "login.microsoftonline.com" not in issuer:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token issuer")
        
    # Verify Audience
    audience = payload.get("aud", "")
    if getattr(settings, "azure_client_id", "") != audience and getattr(settings, "azure_client_id", "") != "":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token audience")
        
    return payload
