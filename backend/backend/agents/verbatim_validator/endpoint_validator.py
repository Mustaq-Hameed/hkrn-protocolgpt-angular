from backend.core.logging import logger

class EndpointValidator:
    """
    Ensures that Primary and Secondary endpoints defined in the draft 
    strictly match the standard ICH M11 definitions without unauthorized creative alterations.
    """
    
    def validate(self, draft_text: str, template_type: str) -> list:
        logger.info(f"Validating endpoints against {template_type} standard.")
        violations = []
        
        # Stub logic: In production, this cross-references the draft against the active template's DB schema.
        draft_lower = draft_text.lower()
        if "primary endpoint" in draft_lower and "estimand" not in draft_lower and template_type == "ICH_M11":
            violations.append("ICH M11 Violation: Primary endpoint must explicitly define the estimand (ICH E9(R1)).")
            
        return violations
