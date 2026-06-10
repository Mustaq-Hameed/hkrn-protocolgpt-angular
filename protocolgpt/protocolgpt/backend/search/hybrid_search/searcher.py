from typing import List, Dict
from azure.search.documents.models import VectorizedQuery
from azure.search.documents.aio import SearchClient
from backend.core.logging import logger

class HybridSearcher:
    """
    The ultimate RAG retrieval engine.
    Combines Vector KNN, BM25 Keyword Search, and Azure's L2 Semantic Ranker 
    into a single optimized query leveraging native Reciprocal Rank Fusion (RRF).
    """
    
    def __init__(self, search_client: SearchClient):
        self.client = search_client

    async def search(self, query_text: str, query_vector: List[float], top: int = 10) -> List[Dict]:
        logger.info(f"Executing Hybrid Native RRF Search. Query: '{query_text}'")
        
        # Prepare the vector component
        vector_query = VectorizedQuery(
            vector=query_vector, 
            k_nearest_neighbors=top * 2, # Pull deeper context for RRF
            fields="chunk_vector"
        )
        
        # Execute Native Azure Hybrid Call
        results = await self.client.search(
            search_text=query_text,
            vector_queries=[vector_query],
            query_type="semantic",
            semantic_configuration_name="default-semantic-config",
            query_language="en-us",
            select=["id", "protocol_id", "text", "metadata_json"],
            top=top
        )
        
        parsed_results = [r async for r in results]
        logger.info(f"Hybrid search returned {len(parsed_results)} results.")
        
        return parsed_results
