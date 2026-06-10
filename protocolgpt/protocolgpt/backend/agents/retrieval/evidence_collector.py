from typing import List, Dict
from backend.core.logging import logger

class EvidenceCollector:
    """
    Parses and strips down the heavy Azure AI Search response payload into a 
    clean, optimized dict format for LLM Prompt Injection (RAG context).
    """
    
    def collate(self, raw_results: List[Dict]) -> List[Dict]:
        evidence = []
        for hit in raw_results:
            # We explicitly drop the 1536-dim vector embeddings here to save memory,
            # keeping only the text and metadata necessary for grounding the LLM.
            evidence_item = {
                "chunk_id": hit.get("id"),
                "text": hit.get("text"),
                "protocol_id": hit.get("protocol_id"),
                "metadata": hit.get("metadata_json", {})
            }
            evidence.append(evidence_item)
            
        logger.info(f"Collated {len(evidence)} evidence chunks for RAG payload.")
        return evidence
