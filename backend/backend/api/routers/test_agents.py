from fastapi import APIRouter
from pydantic import BaseModel
from backend.agents.retrieval.local_json_retriever import LocalJsonRetriever

router = APIRouter(prefix="/api/v1/test-agents", tags=["Agent Testing"])

# Initialize our local retriever once
retriever = LocalJsonRetriever()

class RetrievalRequest(BaseModel):
    condition: str

@router.post("/retrieval")
async def test_retrieval_agent(request: RetrievalRequest):
    """
    Test endpoint for the Local JSON Retriever Agent.
    Pass in a condition (e.g., "Choroideremia") and it will return the context string.
    """
    # 1. Search for matching protocols
    results = retriever.search_by_condition(request.condition)
    
    # 2. Format the context
    context = retriever.format_as_context(results)
    
    return {
        "status": "success",
        "condition_searched": request.condition,
        "protocols_found": len(results),
        "generated_context": context
    }
