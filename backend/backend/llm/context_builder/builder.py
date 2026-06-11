from typing import List, Dict

class ContextBuilder:
    """Handles prompt context sizing and injection for RAG workflows."""
    
    @staticmethod
    def inject_rag_context(base_prompt: str, chunks: List[str], max_tokens: int = 100000) -> str:
        """
        Injects vector chunks into the prompt.
        In production, use tiktoken to measure tokens precisely to avoid exceeding max_tokens.
        """
        context_str = "\n\n--- SOURCE DOCUMENTS ---\n"
        for i, chunk in enumerate(chunks, 1):
            context_str += f"[Doc {i}]: {chunk}\n"
            
        return f"{base_prompt}{context_str}"
