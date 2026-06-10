from backend.llm.model_router.router import ModelRouter

class WindowCalculator:
    """Calculates allowable clinical deviations/windows for visits (e.g., Day 14 +/- 2 days)."""
    def __init__(self):
        self.router = ModelRouter()

    async def calculate_windows(self, visits_json: str, context: str) -> str:
        sys_prompt = "Add target days and +/- day margins to the provided JSON array of visits based on the clinical context."
        user_prompt = f"Visits:\n{visits_json}\n\nContext:\n{context}"
        return await self.router.invoke("claude-sonnet-4-6", sys_prompt, user_prompt)
