import re
from typing import List, Tuple
from .source_tracker import SourceDocument

class EvidenceLinker:
    """
    Links generated sentences to source documents.
    In a full production environment, this integrates with Azure OpenAI embeddings 
    for semantic similarity. Here, it implements a lexical overlap algorithm.
    """
    def __init__(self, min_overlap_ratio: float = 0.20):
        self.min_overlap_ratio = min_overlap_ratio

    def link_evidence(self, sentence: str, sources: List[SourceDocument]) -> List[SourceDocument]:
        """
        Finds the source documents that structurally support the given sentence.
        Returns the top 3 best matching sources.
        """
        if not sentence.strip() or not sources:
            return []
            
        words = set(re.findall(r'\w+', sentence.lower()))
        if not words:
            return []

        scored_sources: List[Tuple[float, SourceDocument]] = []
        
        for source in sources:
            source_words = set(re.findall(r'\w+', source.text.lower()))
            overlap = len(words.intersection(source_words))
            score = overlap / len(words) if words else 0.0
            
            if score >= self.min_overlap_ratio:
                scored_sources.append((score, source))

        # Sort by highest overlap score descending
        scored_sources.sort(key=lambda x: x[0], reverse=True)
        
        # Return top 3 matches
        return [source for score, source in scored_sources[:3]]
