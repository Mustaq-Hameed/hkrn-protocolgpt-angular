from typing import List, Dict

class Reranker:
    """
    Mathematical implementation of Reciprocal Rank Fusion (RRF).
    Used to fuse disjointed result sets (e.g., pure BM25 and pure Vector) 
    when native Azure Hybrid RRF is not available or custom tuning is required.
    """
    
    @staticmethod
    def fuse_results(vector_results: List[Dict], semantic_results: List[Dict], k: int = 60) -> List[Dict]:
        scores = {}
        items = {}
        
        # 1. Rank vector results
        for rank, item in enumerate(vector_results):
            doc_id = item["id"]
            items[doc_id] = item
            # RRF Formula: 1 / (k + rank)
            scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank + 1)
            
        # 2. Rank semantic/BM25 results
        for rank, item in enumerate(semantic_results):
            doc_id = item["id"]
            items[doc_id] = item
            scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank + 1)
            
        # 3. Sort by aggregated RRF score descending
        sorted_ids = sorted(scores.keys(), key=lambda x: scores[x], reverse=True)
        
        return [items[doc_id] for doc_id in sorted_ids]
