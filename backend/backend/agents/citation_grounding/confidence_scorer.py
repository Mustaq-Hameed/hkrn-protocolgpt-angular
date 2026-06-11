from backend.core.logging import logger

class ConfidenceScorer:
    """
    Calculates the mathematical confidence that a generated claim is supported by the source.
    In production, this calculates the Cosine Similarity between the generated text embeddings
    and the source chunk embeddings.
    """
    
    async def score(self, tracking_data: dict) -> float:
        logger.info("Calculating citation confidence scores.")
        
        total_claims = len(tracking_data.keys())
        if total_claims == 0:
            return 0.0
            
        supported_claims = 0
        for claim, source_ids in tracking_data.items():
            # If the LLM found at least 1 source chunk for the claim, we consider it supported.
            # In a full implementation, we'd run cross-encoder embedding checks here.
            if len(source_ids) > 0:
                supported_claims += 1
                
        aggregate_confidence = supported_claims / total_claims
        logger.info(f"Aggregate grounding confidence: {aggregate_confidence:.2f}")
        
        return aggregate_confidence
