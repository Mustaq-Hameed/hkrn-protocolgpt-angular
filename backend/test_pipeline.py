import asyncio
import uuid
from backend.agents.retrieval.local_json_retriever import LocalJsonRetriever
from backend.agents.retrieval.faiss_retriever import FAISSRetriever
from backend.agents.recommendation.agent import RecommendationAgent
from backend.agents.soa_builder.agent import SOABuilderAgent
from backend.state.generation_state import GenerationState

async def test_pipeline():
    print("--- PROTOCOLGPT: LOCAL AGENT TEST PIPELINE ---")
    
    # 1. RETRIEVAL PHASE
    print("\n[1/3] Running Retrieval Agent...")
    retriever = LocalJsonRetriever()
    indication = "Ophthalmology"
    disease = "Stargardt"
    phase = "Phase 2"
    
    exact_matches, partial_matches = retriever.search_protocols(disease, phase, indication)
    
    # We will test using partial matches if exact doesn't exist, just for the pipeline test
    test_results = exact_matches if exact_matches else partial_matches
    
    if not test_results:
        print(f"Error: No historical protocols found for {disease}.")
        return
        
    print(f"  -> Found {len(test_results)} historical JSON protocols for {disease}.")
    
    print("\n[1.5/3] Building Local FAISS Vector Index...")
    faiss_agent = FAISSRetriever()
    vector_store = faiss_agent.process_and_index_json(test_results)
    
    print(f"\n  -> Searching FAISS for relevant ENDPOINT chunks...")
    context_str = faiss_agent.semantic_search(vector_store, query="Primary and Secondary Endpoints for Stargardt Disease", top_k=5)
    print(f"  -> Generated Semantic Context block ({len(context_str)} characters).")

    # 2. RECOMMENDATION PHASE
    print("\n[2/3] Running Recommendation Agent (Multiplexer)...")
    rec_agent = RecommendationAgent()
    
    # Create a mock state with the retrieved data
    state = GenerationState(target_section_id=uuid.uuid4())
    state.retrieved_chunks = [{"text": context_str}]
    
    # We will ask the RecommendationAgent for ENDPOINTS as a test
    endpoints_strategy = await rec_agent.execute(state, indication=indication, target_area="ENDPOINTS")
    
    print("\n=== FINAL RECOMMENDATION (ENDPOINTS) ===")
    print(endpoints_strategy)
    
    # 3. SOA BUILDER PHASE
    print("\n[3/3] Running SoA Builder Agent...")
    soa_agent = SOABuilderAgent()
    
    # The SoA Builder modifies the state directly
    final_state = await soa_agent.execute(state)
    
    print("\n=== FINAL SCHEDULE OF ACTIVITIES ===")
    print(final_state.draft_content)
    
    print("\n>>> Pipeline Test Completed Successfully! <<<")

if __name__ == "__main__":
    # Suppress verbose logging for the test output
    import logging
    logging.getLogger("backend").setLevel(logging.WARNING)
    
    asyncio.run(test_pipeline())
