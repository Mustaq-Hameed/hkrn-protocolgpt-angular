from backend.state.generation_state import GenerationState
from backend.core.logging import logger
from .protocol_writer import ProtocolWriter
from backend.llm.model_router.router import ModelRouter

class DraftingAgent:
    """
    Microsoft Agent Framework (MAF) Node.
    Consumes RAG evidence and generates ICH M11 / NIH-FDA compliant protocol text.
    Handles the MAF self-correction loop if guardrails fail.
    """
    def __init__(self):
        self.writer = ProtocolWriter()
        self.router = ModelRouter()

    async def execute(self, state: GenerationState, template_type: str, section_name: str, disease: str = "") -> GenerationState:
        logger.info(f"[DraftingAgent] Executing draft for section: {section_name}")

        # Compile RAG Evidence
        context_str = "\n---\n".join([chunk.get("text", "") for chunk in state.retrieved_chunks])
        if not context_str:
            logger.warning("Drafting with empty context. Hallucination risk HIGH.")
            context_str = "No external corpus evidence provided."

        # Execute Generation
        draft_text = await self.writer.draft_protocol_section(template_type, section_name, context_str, disease)
        
        # Update State
        state.draft_content = draft_text
        state.hallucination_flag = False # Reset flag on fresh generation
        logger.info("[DraftingAgent] Initial drafting complete.")
        
        return state
        
    async def revise(self, state: GenerationState, revision_feedback: str, disease: str = "") -> GenerationState:
        """
        Triggered by the MAF Workflow Router if the VerbatimValidator or
        CritiqueReviewer rejects the text.
        """
        logger.info(f"[DraftingAgent] Executing self-correction revision loop.")

        indication_rule = f" The protocol indication is {disease}; keep all content about {disease} only." if disease else ""
        sys_prompt = "You are a clinical writer. You must rewrite the protocol text strictly adhering to the reviewer feedback." + indication_rule
        user_prompt = f"Original Draft:\n{state.draft_content}\n\nRequired Revisions:\n{revision_feedback}\n\nRewrite the draft:"
        
        revised_text = await self.router.invoke("claude-sonnet-4-6", sys_prompt, user_prompt)
        
        state.draft_content = revised_text
        state.hallucination_flag = False # Reset flag, assuming fix applied
        logger.info("[DraftingAgent] Revision complete.")
        
        return state
