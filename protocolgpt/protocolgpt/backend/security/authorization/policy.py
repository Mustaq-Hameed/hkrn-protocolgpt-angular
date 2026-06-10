from fastapi import Depends
from ..authentication.jwt_handler import verify_jwt
from ..rbac.roles import require_roles
from ..rbac.permissions import require_permissions

def require_policy_author(payload: dict = Depends(require_roles(["Protocol Author", "System Admin"]))):
    """Macro policy: Requires Author or Admin role."""
    return payload

def require_policy_reviewer(payload: dict = Depends(require_roles(["Protocol Reviewer", "Protocol Author", "System Admin"]))):
    """Macro policy: Requires at least Reviewer role."""
    return payload
