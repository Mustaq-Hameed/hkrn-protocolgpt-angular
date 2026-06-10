import os
from backend.core.logging import logger
from .docx_generator import DocxGenerator
from .pdf_generator import PdfGenerator
from .xml_generator import XmlGenerator
from .ectd_generator import EctdGenerator

class DocumentGenerationFactory:
    """
    EPIC-09: Factory orchestrator for executing the final document assembly.
    Called by the 'ProtocolExportWorkflow' to generate the requested file type.
    """
    
    @staticmethod
    async def generate_document(format_type: str, protocol_data: dict, output_dir: str) -> str:
        format_type = format_type.upper()
        logger.info(f"Factory routing generation for format: {format_type}")
        
        # Ensure base export directory exists
        os.makedirs(output_dir, exist_ok=True)
        
        safe_filename = protocol_data.get("title", "protocol").replace(" ", "_").lower()
        
        if format_type == "DOCX":
            output_path = os.path.join(output_dir, f"{safe_filename}.docx")
            return await DocxGenerator().generate(protocol_data, output_path)
            
        elif format_type == "PDF":
            output_path = os.path.join(output_dir, f"{safe_filename}.pdf")
            return await PdfGenerator().generate(protocol_data, output_path)
            
        elif format_type == "XML":
            output_path = os.path.join(output_dir, f"{safe_filename}.xml")
            return await XmlGenerator().generate(protocol_data, output_path)
            
        elif format_type == "ECTD":
            # eCTD returns a directory path containing the XML backbone, not a single file
            return await EctdGenerator().generate(protocol_data, output_dir)
            
        else:
            raise ValueError(f"Unsupported export format: {format_type}")
