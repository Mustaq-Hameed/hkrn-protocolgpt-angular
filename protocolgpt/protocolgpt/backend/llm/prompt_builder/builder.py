from typing import Dict, List

class PromptBuilder:
    """Standardizes prompt generation for the AI Agents."""
    
    @staticmethod
    def build_messages(system_prompt: str, user_prompt: str) -> List[Dict[str, str]]:
        """Formats the prompt array explicitly for Chat Completions APIs."""
        return [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ]
