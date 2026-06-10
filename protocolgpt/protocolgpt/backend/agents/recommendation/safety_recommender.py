from .base_recommender import BaseRecommender
from .schemas import RecommendationResponse

class SafetyRecommender(BaseRecommender):
    async def recommend_safety(self, disease: str, context: str) -> RecommendationResponse:
        return await self.recommend(disease, context, section="Safety", subsection="Safety Monitoring")
