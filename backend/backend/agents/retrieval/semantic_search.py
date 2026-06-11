from typing import List, Dict
from backend.search.azure_ai_search.client import AzureSearchClientFactory
from backend.search.semantic_search.searcher import SemanticSearcher

class AgentSemanticSearch:
    """Agent wrapper for performing BM25 keyword searches (great for matching NCT IDs)."""
    def __init__(self):
        try:
            client = AzureSearchClientFactory.get_corpus_client()
            self.searcher = SemanticSearcher(client)
        except Exception:
            self.searcher = None

    async def retrieve(self, query: str, top: int = 5) -> List[Dict]:
        if not self.searcher:
            return []
        return await self.searcher.search(query_text=query, top=top)
