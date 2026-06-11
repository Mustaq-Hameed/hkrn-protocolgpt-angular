from backend.llm.model_router.router import ModelRouter

class ProcedureMapper:
    """Maps high-level procedures (e.g., PK sampling, Dosing) to specific visits."""
    def __init__(self):
        self.router = ModelRouter()

    async def map_procedures(self, visits_json: str, context: str) -> str:
        sys_prompt = "Map required clinical procedures to the specific visits. Output a JSON matrix mapping procedures to visits."
        user_prompt = f"Visits:\n{visits_json}\n\nContext:\n{context}"
        return await self.router.invoke("claude-sonnet-4-6", sys_prompt, user_prompt)
