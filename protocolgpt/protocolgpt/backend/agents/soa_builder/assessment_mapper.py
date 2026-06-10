from backend.llm.model_router.router import ModelRouter

class AssessmentMapper:
    """Maps detailed assessments (e.g., 'Vital Signs: BP, HR') and LOINC codes to procedures."""
    def __init__(self):
        self.router = ModelRouter()

    async def map_assessments(self, procedures_json: str, context: str) -> str:
        sys_prompt = "Flesh out the procedures with highly granular assessments. Include standard LOINC/SNOMED terminology where applicable."
        user_prompt = f"Procedures:\n{procedures_json}\n\nContext:\n{context}"
        return await self.router.invoke("claude-sonnet-4-6", sys_prompt, user_prompt)
