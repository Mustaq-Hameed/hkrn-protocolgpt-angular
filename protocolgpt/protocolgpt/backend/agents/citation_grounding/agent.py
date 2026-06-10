from backend.state.generation_state import GenerationState
from backend.core.logging import logger
from .source_tracker import SourceTracker
from .confidence_scorer import ConfidenceScorer
from .citation_mapper import CitationMapper
from .hallucination_flag import HallucinationFlag

class CitationGroundingAgent:
    """
    Microsoft Agent Framework (MAF) Node.
    Satisfies EPIC-04: Enforces strict grounding of LLM output to the retrieved Azure AI Search chunks.
    Injects verifiable citations and triggers workflow self-correction if hallucinations are detected.
    """
    
    def __init__(self):
        self.tracker = SourceTracker()
        self.scorer = ConfidenceScorer()
        self.mapper = CitationMapper()
        self.guardrail = HallucinationFlag()

    async def execute(self, state: GenerationState) -> GenerationState:
        logger.info("[CitationGroundingAgent] Initiating verifiable citation pipeline.")
        
        if not state.draft_content:
            logger.error("No draft content found in state to ground.")
            return state
            
        # 1. Map generated claims back to source chunks
        tracking_data = await self.tracker.track(state.draft_content, state.retrieved_chunks)
        
        # 2. Calculate mathematical grounding confidence
        confidence_score = await self.scorer.score(tracking_data)
        state.confidence_score = confidence_score
        
        # 3. Guardrail Evaluation (Fail Fast)
        if self.guardrail.evaluate(confidence_score, threshold=0.95):
            state.hallucination_flag = True
            logger.warning("[CitationGroundingAgent] Halting pipeline. Re-routing state back to Drafter.")
            return state # MAF router will catch this flag and trigger Drafter.revise()
            
        # 4. Inject physical citations into the text if guardrails passed
        cited_draft = self.mapper.map_citations(state.draft_content, tracking_data, state.retrieved_chunks)
        state.draft_content = cited_draft
        state.citations_mapped = len(tracking_data)
        
        logger.info("[CitationGroundingAgent] Citation grounding complete.")
        return state
