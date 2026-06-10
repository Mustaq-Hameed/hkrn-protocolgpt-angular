from backend.state.generation_state import GenerationState
from backend.core.logging import logger
from .numeric_validator import NumericValidator
from .endpoint_validator import EndpointValidator
from .hallucination_checker import HallucinationChecker

class VerbatimValidatorAgent:
    """
    Microsoft Agent Framework (MAF) Node.
    EPIC-04: The absolute final line of defense before text is presented to a user.
    Executes regex and LLM-based checks to ensure mathematical and clinical exactness.
    """
    
    def __init__(self):
        self.numeric_val = NumericValidator()
        self.endpoint_val = EndpointValidator()
        self.semantic_val = HallucinationChecker()

    async def execute(self, state: GenerationState, template_type: str = "ICH_M11") -> GenerationState:
        logger.info("[VerbatimValidatorAgent] Executing strict validation suite.")
        
        violations = []
        
        # 1. Regex Numeric Verification (Instant)
        num_violations = self.numeric_val.validate(state.draft_content, state.retrieved_chunks)
        violations.extend(num_violations)
        
        # 2. Structural Template Verification (Instant)
        endpoint_violations = self.endpoint_val.validate(state.draft_content, template_type)
        violations.extend(endpoint_violations)
        
        # 3. Semantic Entity Verification (LLM Call)
        semantic_violations = await self.semantic_val.check(state.draft_content, state.retrieved_chunks)
        violations.extend(semantic_violations)
        
        # 4. State Update
        if violations:
            logger.warning(f"[VerbatimValidatorAgent] Found {len(violations)} fatal verbatim violations.")
            # We flag the state as hallucinated.
            # The MAF Workflow Engine will catch this flag and route the violations back to the 
            # DraftingAgent's revise() method automatically.
            state.hallucination_flag = True
            
            # For the architecture simulation, we'll append the violations to the end of the draft 
            # so the revise() method can read them.
            violation_str = "\n".join([f"- {v}" for v in violations])
            state.draft_content += f"\n\n[SYSTEM REVISION REQUIRED]:\n{violation_str}"
        else:
            logger.info("[VerbatimValidatorAgent] All verbatim checks PASSED.")
            state.hallucination_flag = False
            
        return state
