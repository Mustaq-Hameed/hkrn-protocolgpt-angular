from backend.core.logging import logger

class CitationMapper:
    """
    Injects IEEE or standard clinical citation markers (e.g. [1], [NCT012345]) 
    directly into the markdown draft text.
    """
    
    def map_citations(self, draft_text: str, tracking_data: dict, retrieved_chunks: list) -> str:
        logger.info("Injecting citation markers into drafted text.")
        
        cited_text = draft_text
        
        # Simple string replacement for architecture skeleton. 
        # Prod uses precise AST or regex mapping.
        for claim, source_indices in tracking_data.items():
            if source_indices and claim in cited_text:
                # Build the citation tag, e.g. [1, 3]
                citation_tag = f" [{', '.join(map(str, source_indices))}]"
                cited_text = cited_text.replace(claim, claim + citation_tag)
                
        # Append a References section
        references = "\n\n### References\n"
        for i, chunk in enumerate(retrieved_chunks):
            # Fallback to NCT ID if available
            protocol_id = chunk.get('protocol_id', f"Corpus Document {i}")
            references += f"[{i}] {protocol_id}\n"
            
        return cited_text + references
