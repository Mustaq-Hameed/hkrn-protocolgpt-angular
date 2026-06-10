import pytest
from backend.services.approval_service import ApprovalService
from uuid import uuid4

@pytest.mark.asyncio
async def test_21_cfr_part_11_rejects_missing_mfa():
    """
    SECURITY TEST: Validates that EPIC-05 strict e-Signature rules throw a Hard Permission Error 
    if Dual-Factor Authentication was not provided.
    """
    with pytest.raises(PermissionError) as exc_info:
        await ApprovalService.submit_electronic_signature(
            uow=None, 
            protocol_id=uuid4(), 
            user_id=uuid4(),
            printed_name="Dr. John Doe", 
            meaning="Primary Author", 
            is_mfa_verified=False  # Crucial safety failure
        )
        
    assert "21 CFR Part 11" in str(exc_info.value)
    assert "MFA" in str(exc_info.value)
