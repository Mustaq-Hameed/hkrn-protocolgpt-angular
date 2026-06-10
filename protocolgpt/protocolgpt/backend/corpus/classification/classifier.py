class ProtocolClassifier:
    """
    Classifies vector chunks into ICH M11 specific sections 
    (e.g., assigning 'Eligibility' or 'Objectives' tags) to enhance hybrid search.
    """
    
    def classify_chunk(self, chunk: str) -> str:
        text = chunk.lower()
        if "inclusion criteria" in text or "exclusion criteria" in text:
            return "Eligibility Criteria"
        elif "primary endpoint" in text:
            return "Objectives & Endpoints"
        return "General Content"
