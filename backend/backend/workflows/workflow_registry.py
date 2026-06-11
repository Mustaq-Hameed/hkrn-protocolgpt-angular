from backend.workflows.protocol_generation.graph import ProtocolGenerationWorkflow
from backend.workflows.protocol_review.graph import ProtocolReviewWorkflow
from backend.workflows.protocol_approval.graph import ProtocolApprovalWorkflow
from backend.workflows.protocol_export.graph import ProtocolExportWorkflow
from backend.workflows.corpus_ingestion.graph import CorpusIngestionWorkflow

class WorkflowRegistry:
    """
    Centralized singleton registry for retrieving initialized workflow graphs.
    Enables FastAPI Dependency Injection to access workflow orchestrators.
    """
    
    def __init__(self):
        self.generation = ProtocolGenerationWorkflow()
        self.review = ProtocolReviewWorkflow()
        self.approval = ProtocolApprovalWorkflow()
        self.export = ProtocolExportWorkflow()
        self.ingestion = CorpusIngestionWorkflow()

# Singleton Instance
workflow_registry = WorkflowRegistry()
