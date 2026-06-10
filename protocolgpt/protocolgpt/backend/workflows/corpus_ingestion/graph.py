from backend.core.logging import logger
from backend.corpus.ingestion.pipeline import CorpusIngestionPipeline

class CorpusIngestionWorkflow:
    """
    Executes EPIC-06: The Data Factory background job tying extraction to Azure AI Search.
    """
    def __init__(self):
        self.pipeline = CorpusIngestionPipeline()

    async def execute(self, file_path: str, nct_id: str) -> bool:
        logger.info(f"Corpus ingestion workflow triggered for: {nct_id}")
        try:
            return await self.pipeline.run_pipeline(file_path, nct_id)
        except Exception as e:
            logger.error(f"Ingestion pipeline completely aborted for {nct_id}: {str(e)}")
            # Push to dead-letter queue / Azure Service Bus
            raise
