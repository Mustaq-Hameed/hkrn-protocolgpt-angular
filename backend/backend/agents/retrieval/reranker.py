from typing import List, Dict
from backend.search.reranking.rrf import Reranker

class AgentReranker:
    """
    Allows the agent to mathematically fuse disparate search arrays 
    (e.g., from different indices) using Reciprocal Rank Fusion.
    """
    
    @staticmethod
    def apply_rrf(vector_hits: List[Dict], keyword_hits: List[Dict], k: int = 60) -> List[Dict]:
        """Fuses hit arrays prioritizing items that appear high in both lists."""
        return Reranker.fuse_results(vector_hits, keyword_hits, k)
