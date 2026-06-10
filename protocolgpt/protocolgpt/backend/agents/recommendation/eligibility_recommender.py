from .base_recommender import BaseRecommender
from .schemas import RecommendationResponse

class EligibilityRecommender(BaseRecommender):
    async def recommend_eligibility(self, disease: str, context: str) -> RecommendationResponse:
        return await self.recommend(disease, context, section="Eligibility", subsection="Inclusion/Exclusion")
