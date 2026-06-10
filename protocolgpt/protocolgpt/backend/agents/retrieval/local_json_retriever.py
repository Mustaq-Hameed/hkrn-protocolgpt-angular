import os
import json
import logging
from typing import List, Dict, Any

logger = logging.getLogger(__name__)

class LocalJsonRetriever:
    """
    A local retrieval agent that reads parsed clinical trial JSON files from the 
    local disk instead of querying Azure AI Search.
    """
    
    def __init__(self, corpus_dir: str = "data/json_corpus"):
        self.corpus_dir = os.path.abspath(corpus_dir)
        self.protocols: List[Dict[str, Any]] = []
        self._load_corpus()

    def _load_corpus(self):
        """Loads all JSON files from the corpus directory into memory."""
        if not os.path.exists(self.corpus_dir):
            logger.warning(f"Corpus directory not found: {self.corpus_dir}")
            return

        for filename in os.listdir(self.corpus_dir):
            if filename.endswith(".json"):
                filepath = os.path.join(self.corpus_dir, filename)
                try:
                    with open(filepath, 'r', encoding='utf-8') as f:
                        data = json.load(f)
                        self.protocols.append(data)
                except Exception as e:
                    logger.error(f"Error loading {filename}: {e}")
                    
        logger.info(f"Loaded {len(self.protocols)} protocols from local corpus.")

    def search_protocols(self, disease: str, phase: str = None, indication: str = None) -> Dict[str, List[Dict[str, Any]]]:
        """
        Searches the corpus and splits results into 'exact_matches' (matches disease + phase)
        and 'partial_matches' (matches disease but different phase).
        """
        exact_matches = []
        partial_matches = []
        
        disease_lower = disease.lower() if disease else ""
        phase_lower = phase.lower() if phase else ""
        indication_lower = indication.lower() if indication else ""
        
        for p in self.protocols:
            p_cond = p.get("Conditions", "").lower()
            p_ind = p.get("Population_indication", "").lower()
            p_phase = p.get("Phases", "").lower()
            
            # Check if it matches the disease
            matches_disease = disease_lower in p_cond or disease_lower in p_ind
            
            if matches_disease:
                # If phase and indication are provided, check if it's an exact match
                matches_phase = (phase_lower in p_phase) if phase_lower else True
                
                # Simplified indication match for now
                matches_ind = (indication_lower in p_ind or indication_lower in p_cond) if indication_lower else True
                
                if matches_phase and matches_ind:
                    exact_matches.append(p)
                else:
                    partial_matches.append(p)
                    
        return {
            "exact_matches": exact_matches,
            "partial_matches": partial_matches
        }

    def format_as_context(self, protocols: List[Dict[str, Any]]) -> str:
        """
        Formats retrieved protocols into a text block suitable for injecting
        into Claude's prompt context.
        """
        if not protocols:
            return "No historical protocols found for this condition."
            
        context_parts = []
        for idx, p in enumerate(protocols, 1):
            nct = p.get("NCT_Number", f"Unknown_NCT_{idx}")
            title = p.get("Conditions", "Unknown Condition")
            
            context_parts.append(f"--- PROTOCOL REFERENCE {idx}: {nct} ({title}) ---")
            context_parts.append(f"Phase: {p.get('Phases', 'N/A')}")
            context_parts.append(f"Study Design: {p.get('Study_Design', 'N/A')}")
            context_parts.append(f"Enrollment: {p.get('Enrollment', 'N/A')}")
            
            headings = p.get("Headings", [])
            for h in headings:
                h_title = h.get("Title", "")
                h_content = " ".join(h.get("Content", []))
                # Only include key sections to avoid blowing up the context window
                if any(k in h_title.lower() for k in ['objective', 'endpoint', 'inclusion', 'exclusion', 'schedule', 'design']):
                    context_parts.append(f"\n{h_title.upper()}:")
                    context_parts.append(h_content)
                    
            context_parts.append("\n" + "="*40 + "\n")
            
        return "\n".join(context_parts)

# Example Usage
if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    retriever = LocalJsonRetriever()
    
    # Let's search for Choroideremia as a test (from NCT03496012)
    results = retriever.search_by_condition("Choroideremia")
    print(f"\nFound {len(results)} matching protocols.")
    
    if results:
        context_string = retriever.format_as_context(results)
        print("\nGenerated Context Block (first 1000 chars):\n")
        print(context_string[:1000] + "...\n")
