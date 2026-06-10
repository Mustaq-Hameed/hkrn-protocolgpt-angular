import asyncio
from backend.state.review_state import ReviewState
from backend.core.logging import logger
from .consistency_review import ConsistencyReviewer
from .scientific_review import ScientificReviewer
from .gap_analysis import GapAnalyzer
from .quality_scoring import QualityScorer

class CritiqueReviewerAgent:
    """
    Microsoft Agent Framework (MAF) Node.
    Automates the laborious human QA process by running 3 parallel LLM-based 
    review agents over the generated text before it reaches final Approval.
    """
    
    def __init__(self):
        self.consistency = ConsistencyReviewer()
        self.scientific = ScientificReviewer()
        self.gap = GapAnalyzer()
        self.scorer = QualityScorer()

    async def execute(self, state: ReviewState, draft_text: str, protocol_context: str, guidance: str) -> ReviewState:
        logger.info(f"[CritiqueReviewerAgent] Triggering parallel QA analysis for section {state.section_id}")
        
        # Run the 3 specialized reviewer LLMs in parallel to minimize latency
        tasks = [
            self.consistency.review(draft_text, protocol_context),
            self.scientific.review(draft_text),
            self.gap.analyze(draft_text, guidance)
        ]
        
        results = await asyncio.gather(*tasks)
        
        # Flatten the arrays
        raw_critiques = []
        for res in results:
            if isinstance(res, list):
                raw_critiques.extend(res)
                
        # Upgrade to strongly-typed Pydantic State Models
        validated_critiques = self.scorer.assess_severity(raw_critiques)
        
        # Append into MAF Workflow State
        state.critiques.extend(validated_critiques)
        
        blocking_count = sum(1 for c in validated_critiques if c.severity == "BLOCKING")
        if blocking_count > 0:
            logger.warning(f"[CritiqueReviewerAgent] Found {blocking_count} BLOCKING critiques. Routing back to generation.")
            state.is_approved = False
        else:
            logger.info("[CritiqueReviewerAgent] AI QA Review Passed.")
            state.is_approved = True
            
        return state
