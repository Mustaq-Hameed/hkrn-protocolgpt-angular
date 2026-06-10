from typing import List, Dict
from backend.search.azure_ai_search.client import AzureSearchClientFactory
from backend.search.hybrid_search.searcher import HybridSearcher
from backend.core.logging import logger

class AgentHybridSearch:
    """
    Agent wrapper for the core Azure Hybrid Search engine.
    Orchestrates Vector and BM25 queries to fetch contextual grounding data.
    """
    def __init__(self):
        try:
            client = AzureSearchClientFactory.get_corpus_client()
            self.searcher = HybridSearcher(client)
        except Exception as e:
            logger.error(f"Failed to initialize Azure Search Client: {e}")
            self.searcher = None

    async def retrieve(self, query: str, vector: List[float], top: int = 5) -> List[Dict]:
        if not self.searcher:
            logger.warning("Searcher unavailable. Running in mocked evidence mode.")
            return []
        return await self.searcher.search(query_text=query, query_vector=vector, top=top)
