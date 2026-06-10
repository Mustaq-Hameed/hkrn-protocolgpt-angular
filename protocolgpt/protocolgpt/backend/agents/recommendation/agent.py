from backend.state.generation_state import GenerationState
from backend.core.logging import logger
from .design_recommender import DesignRecommender
from .endpoint_recommender import EndpointRecommender
from .eligibility_recommender import EligibilityRecommender
from .safety_recommender import SafetyRecommender
from .base_recommender import BaseRecommender
from .schemas import RecommendationResponse

class RecommendationAgent:
    """
    Microsoft Agent Framework (MAF) Node.
    Acts as a multiplexer. Consumes the highly curated RAG context from the RetrievalAgent 
    and dispatches it to the specific domain expert to generate strategic real-time 
    UI recommendations.
    """
    def __init__(self):
        self.design = DesignRecommender()
        self.endpoints = EndpointRecommender()
        self.eligibility = EligibilityRecommender()
        self.safety = SafetyRecommender()
        self.dynamic = BaseRecommender()

    async def execute(self, state: GenerationState, indication: str, target_area: str, subsection: str = "") -> str:
        logger.info(f"[RecommendationAgent] Triggered for '{indication}', Target: {target_area}")
        
        if not state.retrieved_chunks:
            logger.warning("No RAG evidence found in State. Agent may hallucinate without grounding.")
            
        # Compile all RAG context into a single string for the prompt
        context_str = "\n---\n".join([chunk.get("text", "") for chunk in state.retrieved_chunks])
        
        # Route to the specialized advisor based on target_area
        target_area = target_area.upper()
        if target_area == "ENDPOINTS":
            recommendation_resp = await self.endpoints.recommend_endpoints(indication, context_str, subsection)
        elif target_area == "DESIGN":
            recommendation_resp = await self.design.recommend_design(indication, context_str)
        elif target_area == "ELIGIBILITY":
            recommendation_resp = await self.eligibility.recommend_eligibility(indication, context_str)
        elif target_area == "SAFETY":
            recommendation_resp = await self.safety.recommend_safety(indication, context_str)
        else:
            # Fallback to Dynamic Generic Recommender for ANY other section
            logger.info(f"Using dynamic recommender for section: {target_area}")
            recommendation_resp = await self.dynamic.recommend(
                disease=indication, 
                context=context_str, 
                section=target_area, 
                subsection=subsection
            )
            
        logger.info(f"[RecommendationAgent] Successfully generated recommendations for {target_area}.")
        return recommendation_resp.model_dump_json()
