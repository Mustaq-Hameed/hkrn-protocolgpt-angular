from typing import List, Dict
from azure.search.documents.models import VectorizedQuery
from azure.search.documents.aio import SearchClient
from backend.core.logging import logger

class VectorSearcher:
    """
    Executes pure K-Nearest Neighbor (KNN) semantic similarity searches 
    using 1536-dimensional embeddings (e.g., text-embedding-ada-002).
    """
    
    def __init__(self, search_client: SearchClient):
        self.client = search_client

    async def search(self, query_vector: List[float], top_k: int = 10) -> List[Dict]:
        logger.info(f"Executing Vector KNN Search (k={top_k})")
        
        vector_query = VectorizedQuery(
            vector=query_vector, 
            k_nearest_neighbors=top_k, 
            fields="chunk_vector"
        )
        
        results = await self.client.search(
            search_text=None,
            vector_queries=[vector_query],
            select=["id", "protocol_id", "text", "metadata_json"]
        )
        
        # Async generator consumption
        return [r async for r in results]
