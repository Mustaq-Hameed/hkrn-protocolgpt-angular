from backend.llm.model_router.router import ModelRouter
from backend.core.logging import logger

class SubsectionGenerator:
    """
    Generates granular text blocks (e.g., Section 4.1.1).
    Uses Claude 3.5 Sonnet for precise, clinical tone generation.
    """
    def __init__(self):
        self.router = ModelRouter()

    async def generate(self, subsection_title: str, guidance: str, context: str, disease: str = "") -> str:
        logger.info(f"Generating subsection: {subsection_title} (indication: {disease or 'unspecified'})")

        indication_rule = (
            f"This protocol is for the indication: {disease}. Write ONLY about {disease} — "
            f"do NOT substitute, infer, or write about any other disease or condition. "
            if disease else ""
        )
        sys_prompt = (
            "You are an expert Clinical Trial Medical Writer. "
            + indication_rule +
            "Write the specified protocol subsection using a formal, objective, and precise clinical tone. "
            "You MUST adhere strictly to the Regulatory Guidance provided. "
            "Ground all clinical claims in the provided Evidence Context where available."
        )

        user_prompt = (
            f"Indication: {disease or 'see evidence context'}\n"
            f"Subsection: {subsection_title}\n\n"
            f"Regulatory Guidance:\n{guidance}\n\n"
            f"Evidence Context:\n{context}"
        )

        return await self.router.invoke("claude-sonnet-4-6", sys_prompt, user_prompt)
