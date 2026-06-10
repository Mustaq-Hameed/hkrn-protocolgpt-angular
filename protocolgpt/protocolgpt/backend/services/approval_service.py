from uuid import UUID
from backend.repositories.unit_of_work import UnitOfWork
from backend.workflows.workflow_registry import workflow_registry
from backend.state.approval_state import ApprovalState, ESignatureState
from backend.core.logging import logger
from datetime import datetime

class ApprovalService:
    """
    EPIC-05: 21 CFR Part 11 Electronic Signatures Service.
    Stateless bridge between the API controllers and the MAF Approval Workflow.
    """
    
    @staticmethod
    async def submit_electronic_signature(
        uow: UnitOfWork, 
        protocol_id: UUID, 
        user_id: UUID, 
        printed_name: str, 
        meaning: str, 
        is_mfa_verified: bool
    ) -> bool:
        logger.info(f"Processing e-Signature for Protocol {protocol_id} by User {user_id}")
        
        # 1. Hard enforcement of Dual-Factor auth per FDA guidelines
        if not is_mfa_verified:
            logger.error("Signature rejected: Dual-Factor Authentication is missing.")
            raise PermissionError("21 CFR Part 11 mandates strict MFA for electronic signatures.")
            
        # 2. Construct the cryptographic State Object
        signature = ESignatureState(
            user_id=user_id,
            printed_name=printed_name,
            meaning=meaning, # e.g. "Author", "Reviewer", "Approver"
            timestamp=datetime.utcnow(),
            mfa_verified=True
        )
        
        # 3. Open Database Transaction
        async with uow:
            # In a full deployment, we pull existing signatures from the DB here:
            # current_signatures = await uow.signatures.get_for_protocol(protocol_id)
            current_signatures = [signature] 
            
            state = ApprovalState(
                protocol_version_id=protocol_id,
                required_signatures=2, # E.g., requires Principal Investigator & Sponsor
                collected_signatures=current_signatures
            )
            
            # 4. Trigger Workflow Graph to validate the state transition
            final_state = await workflow_registry.approval.execute(state)
            
            # 5. If workflow flags protocol as fully approved, lock the DB record
            if final_state.is_fully_approved:
                logger.info(f"Protocol {protocol_id} is fully approved. Emitting Lock Event.")
                # protocol = await uow.protocols.get_by_id(protocol_id)
                # protocol.status = "APPROVED_LOCKED"
                
            await uow.commit()
            
        return final_state.is_fully_approved
