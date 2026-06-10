import pytest
from backend.agents.citation_grounding.hallucination_flag import HallucinationFlag

def test_epic_04_hallucination_tolerance_thresholds():
    """
    COMPLIANCE TEST: Validates the EPIC-04 2% error rate mandate.
    """
    guardrail = HallucinationFlag()
    
    # 0.96 confidence should PASS a 0.95 threshold (Return False for Hallucination)
    is_hallucination = guardrail.evaluate(confidence_score=0.96, threshold=0.95)
    assert is_hallucination is False
    
    # 0.92 confidence should FAIL a 0.95 threshold (Return True for Hallucination)
    is_hallucination = guardrail.evaluate(confidence_score=0.92, threshold=0.95)
    assert is_hallucination is True
