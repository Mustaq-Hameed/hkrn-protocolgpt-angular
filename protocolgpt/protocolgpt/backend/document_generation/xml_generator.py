import xml.etree.ElementTree as ET
from xml.dom import minidom
from backend.core.logging import logger

class XmlGenerator:
    """
    EPIC-09: Generates CDISC Operational Data Model (ODM) compliant XML.
    Used for direct system-to-system data transfer (e.g., exporting the SoA Matrix into an EDC system).
    """
    
    async def generate(self, protocol_data: dict, output_path: str) -> str:
        logger.info(f"Initiating CDISC ODM XML generation to {output_path}")
        
        # Build XML Tree
        root = ET.Element("ODM", xmlns="http://www.cdisc.org/ns/odm/v1.3", FileType="Snapshot")
        
        study = ET.SubElement(root, "Study", OID=str(protocol_data.get('project_id', 'STUDY_1')))
        global_vars = ET.SubElement(study, "GlobalVariables")
        
        study_name = ET.SubElement(global_vars, "StudyName")
        study_name.text = protocol_data.get('title', 'Unknown Title')
        
        study_desc = ET.SubElement(global_vars, "StudyDescription")
        study_desc.text = protocol_data.get('indication', 'Unknown Indication')
        
        # Extract the SoA matrix if available and map it to CDISC StudyEventDefs
        # (Mocked for brevity)
        meta_data_version = ET.SubElement(study, "MetaDataVersion", OID="v1.0.0", Name="Protocol Schema")
        
        # Pretty print XML
        xml_string = ET.tostring(root, encoding="utf-8")
        parsed_xml = minidom.parseString(xml_string)
        pretty_xml = parsed_xml.toprettyxml(indent="  ")
        
        try:
            with open(output_path, "w", encoding="utf-8") as f:
                f.write(pretty_xml)
            logger.info("XML successfully generated.")
            return output_path
        except Exception as e:
            logger.error(f"Failed to generate XML: {e}")
            raise
