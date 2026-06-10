from .base_recommender import BaseRecommender
from .schemas import RecommendationResponse

class DesignRecommender(BaseRecommender):
    async def recommend_design(self, disease: str, context: str) -> RecommendationResponse:
        return await self.recommend(disease, context, section="Study Design", subsection="Overall Design")
