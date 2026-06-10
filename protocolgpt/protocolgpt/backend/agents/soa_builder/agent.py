from backend.state.generation_state import GenerationState
from backend.core.logging import logger
from .soa_generator import SOAGenerator
from .schematic_generator import SchematicGenerator

class SOABuilderAgent:
    """
    Microsoft Agent Framework (MAF) Node.
    EPIC-08: Consumes the RAG context and builds a structured Schedule of Activities (SoA) table,
    along with a Mermaid.js visual schematic for the final DOCX export.
    """
    def __init__(self):
        self.soa_gen = SOAGenerator()
        self.schematic_gen = SchematicGenerator()

    async def execute(self, state: GenerationState) -> GenerationState:
        logger.info("[SOABuilderAgent] Triggered to construct SoA Matrix.")
        
        # Compress evidence chunks
        context_str = "\n---\n".join([chunk.get("text", "") for chunk in state.retrieved_chunks])
        if not context_str:
            logger.warning("Building SoA without grounded RAG context.")
            context_str = "Standard Clinical Trial Template."
            
        # 1. Assemble the massive JSON SoA Matrix
        soa_matrix_json = await self.soa_gen.generate_matrix(context_str)
        
        # 2. Generate the visual Mermaid diagram
        mermaid_diagram = await self.schematic_gen.generate_flowchart(soa_matrix_json)
        
        # 3. Inject into the draft state for the final DOCX assembler
        state.draft_content = f"### Schedule of Activities\n```json\n{soa_matrix_json}\n```\n\n### Study Schematic\n```mermaid\n{mermaid_diagram}\n```"
        logger.info("[SOABuilderAgent] SoA and Schematic generated successfully.")
        
        return state
