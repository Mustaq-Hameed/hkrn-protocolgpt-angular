import pytest
from backend.agents.verbatim_validator.numeric_validator import NumericValidator

def test_numeric_validator_passes_correct_numbers(mock_rag_context):
    validator = NumericValidator()
    draft = "Patients must be 18 years of age. Endpoint assessed at 12 months."
    
    violations = validator.validate(draft, mock_rag_context)
    
    assert len(violations) == 0

def test_numeric_validator_catches_hallucinated_numbers(mock_rag_context):
    validator = NumericValidator()
    # LLM hallucinates '6' months and '21' years of age
    draft = "Patients must be 21 years of age. Endpoint assessed at 6 months."
    
    violations = validator.validate(draft, mock_rag_context)
    
    assert len(violations) == 2
    violation_text = " ".join(violations)
    assert "21" in violation_text
    assert "6" in violation_text
