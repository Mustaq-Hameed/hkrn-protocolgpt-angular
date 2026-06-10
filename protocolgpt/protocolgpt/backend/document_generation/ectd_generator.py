import os
import json
from backend.core.logging import logger

class EctdGenerator:
    """
    EPIC-09: Generates the electronic Common Technical Document (eCTD) structure.
    Specifically prepares the protocol for placement in Module 5 (Clinical Study Reports).
    """
    
    async def generate(self, protocol_data: dict, output_dir: str) -> str:
        logger.info(f"Initiating eCTD Module 5 generation to {output_dir}")
        
        # Ensure the eCTD directory structure exists
        module_5_dir = os.path.join(output_dir, "m5", "53-clin-stud-rep", "535-rep-effic-safety-stud")
        os.makedirs(module_5_dir, exist_ok=True)
        
        # 1. Generate the index.xml required by eCTD backbone
        ectd_xml_path = os.path.join(module_5_dir, "index.xml")
        with open(ectd_xml_path, "w") as f:
            f.write("<?xml version='1.0' encoding='UTF-8'?>\n")
            f.write(f"<ectd:study id='{protocol_data.get('project_id', 'STUDY_1')}'>\n")
            f.write(f"  <title>{protocol_data.get('title', 'Unknown')}</title>\n")
            f.write("</ectd:study>")
            
        # 2. Typically, the PDF version of the protocol goes into this folder as well.
        # This orchestrator would call the PdfGenerator here in a full pipeline.
        
        logger.info(f"eCTD backbone successfully generated at {module_5_dir}")
        return module_5_dir
