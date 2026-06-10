from fastapi import APIRouter, Depends, BackgroundTasks, status
from pydantic import BaseModel
from ..dependencies.auth import get_current_user
from backend.services.corpus_service import CorpusService

router = APIRouter(prefix="/api/v1/corpus", tags=["Corpus"])

class IngestionPayload(BaseModel):
    file_path: str
    nct_id: str

@router.post("/ingest", status_code=status.HTTP_202_ACCEPTED)
async def trigger_corpus_ingestion(
    payload: IngestionPayload,
    background_tasks: BackgroundTasks,
    user: dict = Depends(get_current_user)
):
    """
    EPIC-06: API Trigger for the background ETL ingestion pipeline.
    """
    # Enqueue the long-running PDF extraction and Azure Search indexing
    background_tasks.add_task(CorpusService.ingest_document, payload.file_path, payload.nct_id)
    
    return {"status": "ACCEPTED", "message": "Corpus ingestion started."}

@router.post("/fetch/{nct_id}", status_code=status.HTTP_200_OK)
async def fetch_direct_from_ctgov(
    nct_id: str,
    user: dict = Depends(get_current_user)
):
    """
    On-demand fallback endpoint to pull protocol data directly from ClinicalTrials.gov API v2.
    """
    trial_data = await CorpusService.fetch_and_ingest_from_ctgov(nct_id)
    
    if not trial_data:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail=f"NCT ID {nct_id} not found or failed to fetch from CT.gov")
        
    return {"status": "SUCCESS", "message": f"Successfully pulled {nct_id} from CT.gov", "data": trial_data}
