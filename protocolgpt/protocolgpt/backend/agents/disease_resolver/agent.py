from backend.core.logging import logger
from .synonym_resolver import SynonymResolver
from .disease_expander import DiseaseExpander
from .cousin_disease_finder import CousinDiseaseFinder
from .output_mapper import OutputMapper

class DiseaseResolverAgent:
    """
    Microsoft Agent Framework (MAF) Node.
    Analyzes an input indication, traverses SNOMED/MeSH ontologies, and outputs 
    an expanded RAG search query. This explicitly satisfies EPIC-07 for Rare Disease matching.
    """
    
    def __init__(self):
        self.resolver = SynonymResolver()
        self.expander = DiseaseExpander()
        self.cousin_finder = CousinDiseaseFinder()
        self.mapper = OutputMapper()

    async def execute(self, raw_indication: str) -> str:
        logger.info(f"[DiseaseResolverAgent] Triggered for indication: {raw_indication}")
        
        # 1. Resolve synonyms (e.g., ALS -> Amyotrophic Lateral Sclerosis)
        standard_terms = await self.resolver.resolve(raw_indication)
        primary_term = standard_terms[0] if standard_terms else raw_indication
        
        # 2. Expand up the tree to the parent SNOMED/MeSH category
        hierarchy = await self.expander.expand(primary_term)
        parent_term = hierarchy.get("parent_term", "")
        
        # 3. Traverse down to find sibling/cousin rare diseases
        cousins = []
        if parent_term:
            cousins = await self.cousin_finder.find_cousins(parent_term)
            
        # 4. Map the entire traversal into an Azure Search boolean query
        expanded_query = self.mapper.map_to_search_query(primary_term, cousins)
        
        logger.info(f"[DiseaseResolverAgent] Final Expanded Query: {expanded_query}")
        return expanded_query
