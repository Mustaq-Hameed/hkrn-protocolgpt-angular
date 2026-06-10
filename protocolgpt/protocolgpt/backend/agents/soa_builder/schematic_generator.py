from backend.llm.model_router.router import ModelRouter
from backend.core.logging import logger

class SchematicGenerator:
    """
    Generates Mermaid.js flowcharts and timelines representing the SoA study design visually.
    """
    def __init__(self):
        self.router = ModelRouter()

    async def generate_flowchart(self, soa_json: str) -> str:
        logger.info("Generating Mermaid.js schematic for the Protocol.")
        
        sys_prompt = (
            "You are a technical diagrammer. Convert the provided Schedule of Activities JSON "
            "into a valid Mermaid.js gantt chart or flowchart representing the clinical trial timeline. "
            "Output ONLY the raw Mermaid syntax."
        )
        user_prompt = f"SoA Matrix JSON:\n{soa_json}"
        
        return await self.router.invoke("claude-haiku-4-5-20251001", sys_prompt, user_prompt)
