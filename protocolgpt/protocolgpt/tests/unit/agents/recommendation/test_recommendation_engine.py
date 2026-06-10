import pytest
from backend.agents.recommendation.recommendation_engine import RecommendationEngine

def test_calculate_score():
    engine = RecommendationEngine()
    score = engine.calculate_score(freq=1.0, evidence=0.8, recency=0.5, similarity=1.0)
    # (1.0 * 0.40) + (0.8 * 0.25) + (0.5 * 0.15) + (1.0 * 0.20)
    # 0.40 + 0.20 + 0.075 + 0.20 = 0.875
    assert score == 0.875

def test_cousin_disease_expansion():
    engine = RecommendationEngine(minimum_protocol_threshold=10)
    # With hardcoded 3, it should expand
    diseases = engine.get_related_diseases("Stargardt")
    
    assert len(diseases) > 1
    assert diseases[0]["name"] == "Stargardt"
    assert diseases[0]["type"] == "exact_disease"
    assert diseases[1]["type"] == "cousin_disease"
    assert "Retinitis Pigmentosa" in [d["name"] for d in diseases]

@pytest.mark.asyncio
async def test_process_llm_extraction():
    engine = RecommendationEngine()
    raw_json = {
        "items": [
            {
                "value": "BCVA",
                "type": "Primary Endpoint",
                "frequency": 10,
                "protocol_count": 5,
                "study_count": 5,
                "frequency_score": 0.9,
                "evidence_score": 0.8,
                "recency_score": 0.7,
                "supporting_protocols": ["NCT01"],
                "supporting_studies": ["Study A"]
            }
        ]
    }
    
    disease_context = {
        "name": "Stargardt",
        "type": "exact_disease",
        "similarity": 1.0
    }
    
    items = await engine.process_llm_extraction("Endpoints", "Primary", raw_json, disease_context)
    assert len(items) == 1
    item = items[0]
    assert item.value == "BCVA"
    assert item.recommendation_score > 0
    assert item.source_disease == "Stargardt"
