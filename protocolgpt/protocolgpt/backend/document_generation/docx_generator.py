import os
import docx
from docx.shared import Pt, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from backend.core.logging import logger

class DocxGenerator:
    """
    EPIC-09: Generates the final, human-readable MS Word (.docx) document.
    Applies standard Clinical Trial formatting (e.g., margins, headers, pagination).
    """
    
    async def generate(self, protocol_data: dict, output_path: str) -> str:
        logger.info(f"Initiating DOCX generation to {output_path}")
        
        doc = docx.Document()
        
        # 1. Title Page
        doc.add_heading('Clinical Trial Protocol', 0)
        title = doc.add_paragraph(protocol_data.get('title', 'Untitled Protocol'))
        title.alignment = WD_ALIGN_PARAGRAPH.CENTER
        
        doc.add_paragraph(f"Project ID: {protocol_data.get('project_id', 'N/A')}")
        doc.add_paragraph(f"Indication: {protocol_data.get('indication', 'N/A')}")
        doc.add_page_break()
        
        # 2. Iterate through locked sections
        sections = protocol_data.get('sections', [])
        # Assume sections are sorted by sequence_order
        for section in sections:
            doc.add_heading(section.get('name', 'Section'), level=1)
            
            # Basic markdown stripping (In Prod, use python-docx markdown plugins)
            content = section.get('content', '')
            clean_content = content.replace('**', '').replace('###', '')
            
            p = doc.add_paragraph(clean_content)
            p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
            
            doc.add_page_break()
            
        # 3. Save to disk/blob
        try:
            doc.save(output_path)
            logger.info("DOCX successfully generated.")
            return output_path
        except Exception as e:
            logger.error(f"Failed to generate DOCX: {e}")
            raise
