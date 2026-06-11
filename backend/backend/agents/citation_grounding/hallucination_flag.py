from backend.core.logging import logger

class HallucinationFlag:
    """
    EPIC-04 Guardrail Engine.
    Evaluates the aggregate confidence score. If it drops below the strict threshold,
    it raises a boolean flag forcing the MAF Workflow Router to reject the text and try again.
    """
    
    def evaluate(self, confidence_score: float, threshold: float = 0.95) -> bool:
        """
        Returns True if a hallucination is detected (confidence < threshold).
        EPIC-04 mandates extremely low hallucination tolerance (e.g., ≤ 2% error rate).
        """
        if confidence_score < threshold:
            logger.warning(f"HALLUCINATION FLAG TRIGGERED! Score {confidence_score:.2f} is below threshold {threshold}.")
            return True
            
        logger.info("Guardrail check passed. No severe hallucinations detected.")
        return False
