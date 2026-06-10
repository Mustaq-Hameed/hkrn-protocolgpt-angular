import json
from typing import Optional
from backend.core.logging import logger
from backend.llm.model_router.router import ModelRouter
from .recommendation_engine import RecommendationEngine
from .schemas import RecommendationResponse

class BaseRecommender:
    def __init__(self):
        self.router = ModelRouter()
        self.engine = RecommendationEngine()
        # Defaulting to enterprise model as requested previously
        self.model = "claude-sonnet-4-6" 

    async def _extract_from_llm(self, section: str, subsection: str, disease: str, context: str) -> dict:
        sys_prompt = f"""You are a Clinical Protocol AI. Extract historical {section} / {subsection} data for {disease}.
Return ONLY valid JSON matching this schema:
{{
  "items": [
    {{
      "value": "string (e.g. BCVA)",
      "type": "string (e.g. Primary Endpoint)",
      "frequency": int,
      "protocol_count": int,
      "study_count": int,
      "frequency_score": float (0.0-1.0),
      "evidence_score": float (0.0-1.0),
      "recency_score": float (0.0-1.0),
      "supporting_protocols": ["NCT123", "NCT456"],
      "supporting_studies": ["Study A"]
    }}
  ]
}}"""
        user_prompt = f"Extract recommendations based on the following context:\n\n{context}"
        try:
            raw_response = await self.router.invoke(self.model, sys_prompt, user_prompt)
            import re
            # Extract JSON from potential markdown/text wrapper
            match = re.search(r'\{.*\}', raw_response, re.DOTALL)
            if match:
                clean_str = match.group(0)
                return json.loads(clean_str)
            else:
                raise ValueError("No JSON object found in LLM response.")
        except Exception as e:
            logger.error(f"Failed to parse LLM extraction for {section}: {e}")
            return {"items": []}

    async def recommend(self, disease: str, context: str, section: str, subsection: str = "") -> RecommendationResponse:
        logger.info(f"Generating recommendations for {section} -> {subsection} for {disease}")
        
        # 1. Disease Hierarchy Expansion
        disease_targets = self.engine.get_related_diseases(disease)
        
        all_items = []
        for target in disease_targets:
            # 2. Extract from LLM
            # In a real system, context would be filtered per disease target via Azure AI Search / Corpus DB here
            raw_json = await self._extract_from_llm(section, subsection, target["name"], context)
            
            # 3. Score & Process
            items = await self.engine.process_llm_extraction(section, subsection, raw_json, target)
            all_items.extend(items)
            
        # 4. Rank
        return self.engine.rank_recommendations(section, subsection, all_items)
