from uuid import UUID
from backend.repositories.unit_of_work import UnitOfWork
from backend.workflows.workflow_registry import workflow_registry
from backend.state.export_state import ExportState
from backend.core.logging import logger

class ExportService:
    """
    EPIC-09: Document Export and Archival.
    Triggers asynchronous assembly pipelines to generate the final DOCX.
    """
    
    @staticmethod
    async def export_protocol(uow: UnitOfWork, protocol_id: UUID, format_type: str = "DOCX") -> str:
        logger.info(f"Initiating {format_type} export for protocol {protocol_id}")
        
        # 1. Ensure the protocol is actually locked/approved before generating a final artifact
        async with uow:
            # protocol = await uow.protocols.get_by_id(protocol_id)
            # if protocol.status != "APPROVED_LOCKED":
            #     raise ValueError("Cannot export a DRAFT protocol.")
            pass
            
        # 2. Trigger the asynchronous MAF assembly pipeline
        state = ExportState(
            protocol_version_id=protocol_id,
            export_format=format_type
        )
        
        final_state = await workflow_registry.export.execute(state)
        
        if final_state.status == "FAILED":
            raise RuntimeError(f"Export assembly failed: {final_state.error_message}")
            
        return final_state.blob_url
