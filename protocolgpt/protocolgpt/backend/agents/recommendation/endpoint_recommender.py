from .base_recommender import BaseRecommender
from .schemas import RecommendationResponse

class EndpointRecommender(BaseRecommender):
    async def recommend_endpoints(self, disease: str, context: str, subsection: str) -> RecommendationResponse:
        return await self.recommend(disease, context, section="Endpoints", subsection=subsection)
