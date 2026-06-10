from typing import List, Dict
from backend.core.logging import logger

class AzureSearchIndexer:
    """Pushes processed, classified, and chunked documents into Azure AI Search."""
    
    async def index_chunks(self, chunks: List[str], metadata: Dict[str, str], protocol_id: str):
        logger.info(f"Syncing {len(chunks)} chunks to Azure AI Search for protocol {protocol_id}...")
        # Azure Search SDK push logic goes here
        logger.info("Indexing complete.")
