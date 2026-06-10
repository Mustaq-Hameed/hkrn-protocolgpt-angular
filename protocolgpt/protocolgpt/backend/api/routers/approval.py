from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from uuid import UUID
from ..dependencies.uow import get_uow
from ..dependencies.auth import require_mfa
from backend.services.approval_service import ApprovalService
from backend.repositories.unit_of_work import UnitOfWork

router = APIRouter(prefix="/api/v1/approval", tags=["Approvals"])

class SignaturePayload(BaseModel):
    printed_name: str
    meaning: str

@router.post("/{protocol_id}/sign", status_code=status.HTTP_200_OK)
async def submit_electronic_signature(
    protocol_id: UUID, 
    payload: SignaturePayload,
    uow: UnitOfWork = Depends(get_uow), 
    user: dict = Depends(require_mfa) # Note the STRICT require_mfa dependency here!
):
    """
    EPIC-05: 21 CFR Part 11 e-Signature endpoint.
    Only accessible if the JWT contains Dual-Factor Auth claims.
    """
    
    is_approved = await ApprovalService.submit_electronic_signature(
        uow=uow,
        protocol_id=protocol_id,
        user_id=user["user_id"],
        printed_name=payload.printed_name,
        meaning=payload.meaning,
        is_mfa_verified=True # Validated by the require_mfa dependency
    )
    
    return {"status": "SUCCESS", "protocol_locked": is_approved}
