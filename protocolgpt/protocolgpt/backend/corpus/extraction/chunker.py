from typing import List

class SemanticChunker:
    """
    Splits massive raw protocol texts into 1024-token chunks with overlap 
    to preserve semantic continuity for Azure AI Search vectorization.
    """
    
    def chunk_text(self, text: str, chunk_size: int = 1000, overlap: int = 100) -> List[str]:
        words = text.split()
        chunks = []
        for i in range(0, len(words), chunk_size - overlap):
            chunk = " ".join(words[i:i + chunk_size])
            chunks.append(chunk)
        return chunks
