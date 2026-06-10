from typing import List, Dict
from azure.search.documents.aio import SearchClient
from backend.core.logging import logger

class SemanticSearcher:
    """
    Executes BM25 Lexical (Keyword) searches enhanced by Azure's L2 Semantic Ranker.
    Crucial for matching exact protocol numbers (e.g., 'NCT01234567') or specific drug names.
    """
    
    def __init__(self, search_client: SearchClient):
        self.client = search_client

    async def search(self, query_text: str, top: int = 10) -> List[Dict]:
        logger.info(f"Executing BM25 + Semantic Search for: '{query_text}'")
        
        results = await self.client.search(
            search_text=query_text,
            query_type="semantic",
            semantic_configuration_name="default-semantic-config",
            query_language="en-us",
            select=["id", "protocol_id", "text", "metadata_json"],
            top=top
        )
        
        return [r async for r in results]
