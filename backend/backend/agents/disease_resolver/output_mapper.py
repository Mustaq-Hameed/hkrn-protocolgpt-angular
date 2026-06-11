from typing import List

class OutputMapper:
    """
    Maps the expanded graph of standard terms and cousins into a highly optimized 
    boolean search string formatted specifically for Azure AI Search BM25 routing.
    """
    
    def map_to_search_query(self, primary_term: str, cousins: List[str]) -> str:
        if not cousins:
            return f'"{primary_term}"'
            
        cousin_str = " OR ".join([f'"{c}"' for c in cousins])
        
        # Heavy weight to the exact match, lighter weight fallback to cousins
        return f'("{primary_term}"^2 OR {cousin_str})'
