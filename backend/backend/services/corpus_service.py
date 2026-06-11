from backend.core.logging import logger
from backend.workflows.workflow_registry import workflow_registry
from backend.corpus.ingestion.ctgov_client import CTGovClient
from typing import Dict, Any, Optional

class CorpusService:
    """
    Business logic for managing background Corpus Ingestion tasks (EPIC-06).
    """
    
    @staticmethod
    async def ingest_document(file_path: str, nct_id: str) -> bool:
        logger.info(f"Service triggering ingestion for {nct_id}")
        
        # Trigger the ETL pipeline (PDF/DOCX extraction -> Chunking -> Vector DB)
        success = await workflow_registry.ingestion.execute(file_path, nct_id)
        
        return success

    @staticmethod
    async def fetch_and_ingest_from_ctgov(nct_id: str) -> Optional[Dict[str, Any]]:
        logger.info(f"Triggering on-demand CT.gov fetch for {nct_id}")
        
        # Fetch directly from API
        trial_data = await CTGovClient.fetch_trial_by_nct(nct_id)
        if not trial_data:
            return None
            
        # In a real scenario, we'd save this JSON to a temp file and execute the workflow
        # success = await workflow_registry.ingestion.execute(temp_json_path, nct_id)
        
        return trial_data
