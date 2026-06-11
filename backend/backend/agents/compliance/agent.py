import asyncio
from backend.state.review_state import ReviewState, CritiqueItem
from backend.core.logging import logger
from .ich_e6_validator import ICHE6Validator
from .ich_m11_validator import ICHM11Validator
from .fda_validator import FDAValidator
from .ema_validator import EMAValidator
from .gcp_validator import GCPValidator

class ComplianceAgent:
    """
    Microsoft Agent Framework (MAF) Node.
    Executes a parallelized, global regulatory audit against the drafted protocol section.
    """
    
    def __init__(self):
        self.ich_e6 = ICHE6Validator()
        self.ich_m11 = ICHM11Validator()
        self.fda = FDAValidator()
        self.ema = EMAValidator()
        self.gcp = GCPValidator()

    async def execute(self, state: ReviewState, draft_text: str) -> ReviewState:
        logger.info(f"[ComplianceAgent] Triggering global regulatory audit for section {state.section_id}")
        
        # Execute all 5 global regulatory bodies in parallel
        tasks = [
            self.ich_e6.validate(draft_text),
            self.ich_m11.validate(draft_text),
            self.fda.validate(draft_text),
            self.ema.validate(draft_text),
            self.gcp.validate(draft_text)
        ]
        
        results = await asyncio.gather(*tasks)
        
        # Flatten results
        raw_critiques = []
        for res in results:
            if isinstance(res, list):
                raw_critiques.extend(res)
                
        # Parse into typed MAF objects
        for crit in raw_critiques:
            severity = str(crit.get("severity", "MINOR")).upper()
            if severity not in ["MINOR", "MAJOR", "BLOCKING"]:
                severity = "MINOR"
                
            # Prefix the comment so the user knows which regulatory body flagged it
            item = CritiqueItem(
                severity=severity,
                comment=f"[REGULATORY COMPLIANCE]: {crit.get('comment', 'Violation')}",
                resolved=False
            )
            state.critiques.append(item)
            
        blocking_count = sum(1 for c in state.critiques if c.severity == "BLOCKING")
        if blocking_count > 0:
            logger.warning(f"[ComplianceAgent] Protocol failed regulatory audit. {blocking_count} BLOCKING issues found.")
            state.compliance_passed = False
        else:
            logger.info("[ComplianceAgent] Global regulatory audit PASSED.")
            state.compliance_passed = True
            
        return state
