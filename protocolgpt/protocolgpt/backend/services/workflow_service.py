from uuid import UUID
from backend.repositories.unit_of_work import UnitOfWork
from backend.workflows.workflow_registry import workflow_registry
from backend.state.generation_state import GenerationState
from backend.state.review_state import ReviewState
from backend.core.logging import logger
from backend.agents.retrieval.local_json_retriever import LocalJsonRetriever
from backend.agents.retrieval.faiss_retriever import FAISSRetriever
from backend.corpus.ingestion.ctgov_client import CTGovClient
from backend.agents.recommendation.agent import RecommendationAgent
from backend.agents.drafting.docx_generator import DocxGenerator

class WorkflowService:
    """
    Bridges the stateless HTTP API layer with the stateful Microsoft Agent Framework (MAF) workflows.
    """
    
    @staticmethod
    async def trigger_section_generation(uow: UnitOfWork, section_id: UUID) -> bool:
        """
        EPIC-04: Triggers the AI drafting engine to write a protocol section.
        """
        logger.info(f"Triggering AI generation for section: {section_id}")
        
        # 1. Initialize MAF State
        initial_state = GenerationState(target_section_id=section_id)
        
        # 2. Execute the DAG (Retrieval -> Drafting -> Validation)
        try:
            final_state = await workflow_registry.generation.execute(initial_state)
        except Exception as e:
            logger.error(f"Generation workflow aborted: {str(e)}")
            raise
            
        # 3. Persist the generated draft to the database
        async with uow:
            # Simulated: uow.sections.get_by_id(section_id)
            # section.content = final_state.draft_content
            # await uow.commit()
            pass
            
        return True

    @staticmethod
    async def generate_full_protocol(request_data: dict) -> bool:
        """
        EPIC-05: Orchestrates the E2E protocol generation.
        1. Retrieval (Local JSON or CT.gov)
        2. Recommendation
        3. Drafting (All Sections)
        4. DOCX Export
        """
        disease = request_data.get('disease_name')
        phase = request_data.get('phase')
        indication = request_data.get('indication')
        nct_id = request_data.get('nct_id')
        
        logger.info(f"Starting E2E Protocol Generation for: {disease} - Phase {phase}")
        
        # 1. Retrieval Agent (Local JSON)
        retriever = LocalJsonRetriever()
        results_dict = retriever.search_protocols(disease=disease, phase=phase, indication=indication)
        
        exact_matches = results_dict.get("exact_matches", [])
        partial_matches = results_dict.get("partial_matches", [])
        
        context_data = ""
        if not exact_matches and not partial_matches:
            logger.warning(f"No local data found for {disease}. Falling back to ClinicalTrials.gov...")
            
            # Fallback to CT.gov
            if nct_id:
                ct_data = await CTGovClient.fetch_trial_by_nct(nct_id)
                if ct_data:
                    context_data = str(ct_data)
            else:
                ct_trials = await CTGovClient.search_trials_by_condition(disease, phase)
                if ct_trials:
                    context_data = str(ct_trials[:3]) # Limit to top 3 trials for context
        else:
            logger.info(f"Found {len(exact_matches)} exact matches and {len(partial_matches)} partial matches.")
            
            # 1a. Build FAISS for Exact Matches -> Populating the Draft
            if exact_matches:
                logger.info("Building FAISS vector index for Exact Matches (Draft Population)...")
                faiss_agent_exact = FAISSRetriever()
                vector_store_exact = faiss_agent_exact.process_and_index_json(exact_matches)
                exact_context_data = faiss_agent_exact.semantic_search(vector_store_exact, query="Study Design, Overall Design, Rationale", top_k=6)
                
                logger.info("Passing EXACT matches to Drafting Agent to Auto-Populate UI...")
                # The data will be sent back to the UI to populate the 15 sections natively.
                # DOCX generation is now handled separately by the 'export-docx' endpoint!
                
            # 1b. Build FAISS for Partial Matches -> Recommendations
            if partial_matches:
                logger.info("Building FAISS vector index for Partial Matches (UI Recommendations)...")
                faiss_agent_partial = FAISSRetriever()
                vector_store_partial = faiss_agent_partial.process_and_index_json(partial_matches)
                context_data = faiss_agent_partial.semantic_search(vector_store_partial, query="Study Design, Overall Design, Rationale", top_k=6)
            else:
                context_data = exact_context_data if exact_matches else ""
            
        if not context_data:
            logger.error("Could not retrieve any context locally or from CT.gov. Aborting generation.")
            return False
            
        # 2. Recommendation Agent (New Architecture)
        logger.info("Initializing New Recommendation Agent Architecture...")
        rec_agent = RecommendationAgent()
        
        # We must package context into GenerationState
        from backend.state.generation_state import GenerationState
        import uuid
        state = GenerationState(target_section_id=uuid.uuid4())
        state.retrieved_chunks = [{"text": context_data[:10000]}] # Protect context limits
        
        # Trigger the recommendation agent for Study Design
        blueprint_json = await rec_agent.execute(
            state=state, 
            indication=disease, 
            target_area="DESIGN",
            subsection="Overall Design"
        )
        
        logger.info("Structured Blueprint generated successfully!")
        logger.info(blueprint_json)
        
        # 3. Drafting & DOCX (To be implemented)
        logger.info("Passing blueprint to Drafting Agent and DOCX formatter (Coming next)...")
        
        return True

    @staticmethod
    async def trigger_section_review(uow: UnitOfWork, section_id: UUID, reviewer_id: UUID) -> bool:
        """
        Triggers the parallel human/AI critique review process.
        """
        logger.info(f"Triggering Critique Review for section: {section_id}")
        
        initial_state = ReviewState(section_id=section_id, reviewer_id=reviewer_id)
        
        try:
            final_state = await workflow_registry.review.execute(initial_state)
        except Exception as e:
            logger.error(f"Review workflow aborted: {str(e)}")
            raise
            
        # Update DB with approval status
        return final_state.is_approved
