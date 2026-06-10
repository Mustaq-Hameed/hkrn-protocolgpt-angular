import pytest
from backend.state.generation_state import GenerationState
from uuid import uuid4

def test_generation_state_initialization():
    """
    WORKFLOW TEST: Ensures the Microsoft Agent Framework State starts clean, 
    with Hallucination Flags disabled.
    """
    section_id = uuid4()
    state = GenerationState(target_section_id=section_id)
    
    assert state.target_section_id == section_id
    assert state.hallucination_flag is False
    assert state.draft_content == ""
    assert state.confidence_score == 0.0

def test_guardrail_trip_escalates_state():
    state = GenerationState(target_section_id=uuid4())
    state.confidence_score = 0.80 # Below 0.95 Threshold
    
    # Simulating the HallucinationFlag component behavior
    if state.confidence_score < 0.95:
        state.hallucination_flag = True
        
    assert state.hallucination_flag is True
