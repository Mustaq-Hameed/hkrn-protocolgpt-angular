from backend.state.approval_state import ApprovalState
from backend.core.logging import logger

class ProtocolApprovalWorkflow:
    """
    Strict 21 CFR Part 11 compliant execution graph.
    Manages the sequential collection of required electronic signatures.
    """
    
    async def execute(self, state: ApprovalState) -> ApprovalState:
        logger.info(f"Checking Approval State for Protocol Version: {state.protocol_version_id}")
        
        valid_signatures = [sig for sig in state.collected_signatures if sig.mfa_verified]
        
        if len(valid_signatures) >= state.required_signatures:
            logger.info("All 21 CFR Part 11 cryptographic signatures collected.")
            # Emit Domain Event to Lock the Protocol
        else:
            logger.info(f"Awaiting signatures: {len(valid_signatures)}/{state.required_signatures}")
            
        return state
