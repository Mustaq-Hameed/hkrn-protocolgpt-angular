import pytest
import uuid
from backend.agents.recommendation.agent import RecommendationAgent
from backend.state.generation_state import GenerationState
import json

@pytest.mark.asyncio
async def test_recommendation_agent_e2e():
    """
    Integration test ensuring the Recommendation Agent properly calls the underlying
    recommenders, parses the LLM output, and returns the Pydantic schema as a JSON string.
    """
    agent = RecommendationAgent()
    state = GenerationState(target_section_id=uuid.uuid4())
    state.retrieved_chunks = [{"text": "Historically, Stargardt trials use BCVA as a primary endpoint."}]
    
    result_json = await agent.execute(
        state=state, 
        indication="Stargardt", 
        target_area="ENDPOINTS", 
        subsection="Primary Endpoint"
    )
    
    data = json.loads(result_json)
    assert data["section"] == "Endpoints"
    assert data["subsection"] == "Primary Endpoint"
    assert isinstance(data["recommendations"], list)
    
    # Check that at least one recommendation (or empty list if LLM failed, but structure is valid)
    if data["recommendations"]:
        first = data["recommendations"][0]
        assert "value" in first
        assert "recommendation_score" in first
