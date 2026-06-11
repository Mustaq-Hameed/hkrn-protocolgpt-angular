from fastapi import Depends, HTTPException, status
from backend.security.authentication.jwt_handler import verify_jwt
from backend.core.logging import logger

def require_mfa(payload: dict = Depends(verify_jwt)) -> dict:
    """
    Enforces Multi-Factor Authentication for 21 CFR Part 11 Electronic Signatures.
    Validates the 'amr' (Authentication Methods References) claim.
    """
    amr = payload.get("amr", [])
    
    # Azure AD uses 'mfa' in the AMR array if multi-factor was satisfied
    if "mfa" not in amr:
        logger.warning(f"MFA requirement failed for user. AMR claims: {amr}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN, 
            detail="Multi-Factor Authentication (MFA) is strictly required to perform this action."
        )
        
    return payload
