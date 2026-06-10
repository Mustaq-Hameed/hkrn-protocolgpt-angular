import jwt
from fastapi import HTTPException, Security, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from backend.core.logging import logger

security = HTTPBearer()

def verify_jwt(credentials: HTTPAuthorizationCredentials = Security(security)) -> dict:
    """
    Decodes and validates the JWT.
    In production, this must fetch the JWKS from Azure AD / Keycloak to verify the RS256 signature.
    """
    token = credentials.credentials
    try:
        # Mocking signature verification for skeleton. 
        # Prod: jwt.decode(token, key=jwks_client.get_signing_key_from_jwt(token).key, algorithms=["RS256"])
        payload = jwt.decode(token, options={"verify_signature": False})
        return payload
    except jwt.ExpiredSignatureError:
        logger.warning("Authentication failed: Token expired")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token has expired")
    except jwt.InvalidTokenError as e:
        logger.warning(f"Authentication failed: Invalid token - {str(e)}")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
