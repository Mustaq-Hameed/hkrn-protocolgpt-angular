import logging
from typing import List, Dict, Any
from .schemas import RecommendationItem, RecommendationResponse
from backend.llm.model_router.router import ModelRouter

logger = logging.getLogger(__name__)

class RecommendationEngine:
    """
    Core engine handling Cousin Disease expansion and Evidence Scoring.
    """
    def __init__(self, minimum_protocol_threshold: int = 10):
        self.min_threshold = minimum_protocol_threshold
        # Mock hierarchy for demonstration; in production this maps to an ontology DB
        self.disease_hierarchy = {
            "Stargardt": {
                "cousins": ["Retinitis Pigmentosa", "Leber Congenital Amaurosis", "Geographic Atrophy", "Dry AMD"],
                "family": "Inherited Retinal Dystrophy",
                "therapeutic_area": "Ophthalmology"
            }
        }
        self.router = ModelRouter()

    def get_related_diseases(self, exact_disease: str) -> List[Dict[str, Any]]:
        """Level 1 to Level 5 Hierarchy Resolution."""
        # Simulated DB count check
        exact_count = 3  # Hardcoded for example: 'Stargardt Disease Protocol Count = 3'
        
        diseases_to_search = [{"name": exact_disease, "type": "exact_disease", "similarity": 1.0}]
        
        if exact_count < self.min_threshold:
            logger.info(f"Protocol count for {exact_disease} ({exact_count}) below threshold ({self.min_threshold}). Expanding to cousins.")
            hierarchy = self.disease_hierarchy.get(exact_disease, {})
            cousins = hierarchy.get("cousins", [])
            for cousin in cousins:
                diseases_to_search.append({
                    "name": cousin, 
                    "type": "cousin_disease", 
                    "similarity": 0.75 # Lower similarity for cousins
                })
        return diseases_to_search

    def calculate_score(self, freq: float, evidence: float, recency: float, similarity: float) -> float:
        """
        recommendation_score = (frequency_score * 0.40 + evidence_score * 0.25 + recency_score * 0.15 + similarity_score * 0.20)
        """
        score = (freq * 0.40) + (evidence * 0.25) + (recency * 0.15) + (similarity * 0.20)
        return round(score, 3)

    async def process_llm_extraction(
        self, 
        section: str, 
        subsection: str, 
        raw_llm_json: dict, 
        disease_context: Dict[str, Any]
    ) -> List[RecommendationItem]:
        """
        Parses raw LLM extraction, calculates scores, and returns structured RecommendationItems.
        """
        items = []
        for raw_item in raw_llm_json.get("items", []):
            freq_score = float(raw_item.get("frequency_score", 0.5))
            evidence_score = float(raw_item.get("evidence_score", 0.5))
            recency_score = float(raw_item.get("recency_score", 0.8))
            similarity = float(disease_context["similarity"])
            
            final_score = self.calculate_score(freq_score, evidence_score, recency_score, similarity)
            
            item = RecommendationItem(
                value=raw_item.get("value", ""),
                recommendation_type=raw_item.get("type", "Unknown"),
                frequency=raw_item.get("frequency", 0),
                protocol_count=raw_item.get("protocol_count", 0),
                study_count=raw_item.get("study_count", 0),
                similarity_score=similarity,
                recommendation_score=final_score,
                source_disease=disease_context["name"],
                evidence_type=disease_context["type"],
                supporting_protocols=raw_item.get("supporting_protocols", []),
                supporting_studies=raw_item.get("supporting_studies", [])
            )
            items.append(item)
        return items

    def rank_recommendations(self, section: str, subsection: str, items: List[RecommendationItem]) -> RecommendationResponse:
        """Sorts recommendations by final score and returns the structured response."""
        sorted_items = sorted(items, key=lambda x: x.recommendation_score, reverse=True)
        return RecommendationResponse(
            section=section,
            subsection=subsection,
            recommendations=sorted_items
        )
