from typing import List, Dict
from backend.search.azure_ai_search.client import AzureSearchClientFactory
from backend.search.vector_search.searcher import VectorSearcher

class AgentVectorSearch:
    """Agent wrapper for performing strict K-Nearest Neighbor semantic similarity searches."""
    def __init__(self):
        try:
            client = AzureSearchClientFactory.get_corpus_client()
            self.searcher = VectorSearcher(client)
        except Exception:
            self.searcher = None

    async def retrieve(self, vector: List[float], top: int = 5) -> List[Dict]:
        if not self.searcher:
            return []
        return await self.searcher.search(query_vector=vector, top_k=top)
