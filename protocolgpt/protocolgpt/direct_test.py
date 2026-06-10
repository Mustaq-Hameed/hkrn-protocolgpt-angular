import asyncio
import logging
from backend.agents.recommendation.agent import RecommendationAgent
from backend.state.generation_state import GenerationState
import uuid
import json

logging.getLogger("backend").setLevel(logging.WARNING)

async def run_test():
    rec_agent = RecommendationAgent()
    state = GenerationState(target_section_id=uuid.uuid4())
    state.retrieved_chunks = [{"text": "Historically, primary endpoints for Stargardt disease include Best Corrected Visual Acuity (BCVA) at 12 months, and secondary endpoints include macular thickness."}]
    
    print("Testing Recommendation Agent...")
    strategy = await rec_agent.execute(state, indication="Stargardt", target_area="ENDPOINTS")
    print("\n--- JSON OUTPUT ---")
    print(json.dumps(json.loads(strategy), indent=2))

if __name__ == "__main__":
    asyncio.run(run_test())
