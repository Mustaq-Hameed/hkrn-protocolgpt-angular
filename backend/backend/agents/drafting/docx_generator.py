import os
import json
import logging
from docx import Document
from docx.shared import Pt, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from datetime import datetime

logger = logging.getLogger(__name__)

class DocxGenerator:
    """
    Generates a structured Word Document (.docx) representing the final Study Protocol.
    It builds all 15 core sections and subsections dynamically based on the Excel template structure.
    """
    def __init__(self, template_json_path: str = "excel_dump.json"):
        self.template_json_path = template_json_path
        
    def _get_heading_level(self, title: str) -> int:
        """Determines the heading level based on the section numbering (e.g., '1.1' -> level 2)."""
        if not title or not title[0].isdigit():
            return 1 # Fallback to Heading 1 for Title Page, Synopsis, etc.
            
        parts = title.split(" ")[0].split(".")
        # Filter out empty strings from trailing dots
        parts = [p for p in parts if p.isdigit()]
        return min(len(parts), 3) # Max heading level 3

    def generate_protocol_document(self, output_filename: str, ui_content_map: dict, disease: str) -> str:
        """
        Creates the .docx file with all 15 sections, injecting the final edited text from the UI.
        ui_content_map should be a dict like {"1.1 Disease Background": "The final text the user edited..."}
        """
        logger.info(f"Generating final DOCX draft for {disease} from UI content...")
        
        doc = Document()
        
        # --- ADD HEADER ---
        section = doc.sections[0]
        header = section.header
        header_para = header.paragraphs[0]
        header_para.text = f"ProtocolGPT AI Sponsor\nClinical Study Protocol\nStudy AI-001\n{datetime.now().strftime('%d %B %Y')}"
        header_para.alignment = WD_ALIGN_PARAGRAPH.LEFT
        for run in header_para.runs:
            run.font.size = Pt(9)
            
        # --- TITLE PAGE (Matching NCT03033108 Acucela PDF) ---
        doc.add_paragraph().add_run("ProtocolGPT AI Sponsor").bold = True
        doc.add_paragraph().add_run("Clinical Study Protocol").bold = True
        doc.add_paragraph(f"Study AI-001\n{datetime.now().strftime('%d %B %Y')}\n")
        
        # Helper for key-value pairs
        def add_title_field(label: str, value: str):
            p = doc.add_paragraph()
            p.add_run(label).bold = True
            p.add_run(f"\n{value}\n")
            
        add_title_field("PROTOCOL TITLE:", f"A Phase 2 Multicenter, Randomized, Masked Study Evaluating the Pharmacodynamics of AI-Generated Therapy in Subjects with {disease}")
        add_title_field("PROTOCOL NUMBER:", "AI-001")
        add_title_field("NAME OF TEST ARTICLE:", "AI-Generated Investigational Product")
        add_title_field("INDICATION:", disease)
        add_title_field("DEVELOPMENT PHASE:", "Phase 2")
        add_title_field("STUDY DESIGN:", "Multicenter, randomized, masked, parallel-group")
        add_title_field("SPONSOR:", "ProtocolGPT Enterprise\n123 AI Boulevard, Suite 500\nSeattle, WA 98101")
        add_title_field("DATE OF PROTOCOL:", datetime.now().strftime('%d %B %Y'))
        
        confidential = doc.add_paragraph()
        confidential.add_run("The information contained in this document, particularly unpublished data, is the property or under control of ProtocolGPT, and is provided to you in confidence as an Investigator... You will not disclose any of the information to others without written authorization.").italic = True
        confidential.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        
        doc.add_page_break()
        
        # --- SPONSOR SIGNATURE PAGE ---
        doc.add_heading("1. Sponsor Signature Page", level=1)
        doc.add_paragraph("Protocol Number: AI-001")
        doc.add_paragraph(f"Protocol Title: A Phase 2 Multicenter, Randomized, Masked Study Evaluating the Pharmacodynamics of AI-Generated Therapy in Subjects with {disease}")
        doc.add_paragraph("\nApproved by:\n")
        doc.add_paragraph("___________________________       _________________")
        doc.add_paragraph("Medical Director                  Date")
        doc.add_page_break()
        
        # --- KEY ROLES AND CONTACTS ---
        doc.add_heading("2. Key Roles and Contacts", level=1)
        doc.add_paragraph("Key roles may be updated by written notification to the clinical sites without a protocol amendment.")
        add_title_field("Sponsor:", "ProtocolGPT Enterprise\n123 AI Boulevard, Suite 500\nSeattle, WA 98101\nPhone: 555-0100")
        doc.add_page_break()
        
        # Load the 15 sections template
        try:
            with open(self.template_json_path, 'r', encoding='utf-8') as f:
                template_data = json.load(f)
        except Exception as e:
            logger.error(f"Could not load Excel dump: {e}")
            template_data = []

        # Iterate through the structured template and build the document
        for row in template_data:
            section_title = row.get("Data Sources ", "").strip()
            if not section_title or section_title == "TITLE/TOPIC" or section_title == "Data Sources":
                continue
                
            # Determine Heading level
            level = self._get_heading_level(section_title)
            doc.add_heading(section_title, level)
            
            # Subtopics
            subtopics = row.get("https://www.ich.org/\n", "").strip()
            if subtopics and subtopics != "SUBTOPICS":
                p = doc.add_paragraph()
                p.add_run("Included Components: ").bold = True
                p.add_run(subtopics.replace("\n", ", "))
                
            # Explanation
            explanation = row.get("https://www.ema.europa.eu/en/ich-e6-good-clinical-practice-scientific-guideline", "").strip()
            if explanation and explanation != "SIMPLE EXPLANATION":
                doc.add_paragraph(f"Guidance: {explanation}").italic = True
                
            # Example / Draft Text
            # We look up the exact section title in the user's content map
            final_text = ui_content_map.get(section_title)
            
            if final_text:
                # Try to parse as JSON to see if it's the SoA Matrix
                try:
                    import json
                    soa_data = json.loads(final_text)
                    if isinstance(soa_data, dict) and "visits" in soa_data and "procedures" in soa_data:
                        logger.info("Detected SoA Matrix JSON! Rendering native DOCX Table...")
                        
                        visits = soa_data.get("visits", [])
                        procedures = soa_data.get("procedures", [])
                        
                        # Create Table
                        table = doc.add_table(rows=1, cols=len(visits) + 1)
                        table.style = 'Table Grid'
                        
                        # Header Row
                        hdr_cells = table.rows[0].cells
                        hdr_cells[0].text = 'Procedure / Assessment'
                        for i, visit in enumerate(visits):
                            visit_str = f"{visit.get('visit_name', '')}\nDay {visit.get('day', '')}"
                            hdr_cells[i+1].text = visit_str
                            
                        # Procedure Rows
                        for proc in procedures:
                            row_cells = table.add_row().cells
                            row_cells[0].text = proc.get('procedure_name', 'Unknown')
                            
                            applicable = proc.get('applicable_visits', [])
                            for i, visit in enumerate(visits):
                                if visit.get('visit_name') in applicable:
                                    row_cells[i+1].text = "X"
                                else:
                                    row_cells[i+1].text = ""
                                    
                        # We rendered the table, skip adding it as text
                        continue
                except (json.JSONDecodeError, TypeError):
                    pass # Not JSON, just standard text
                    
                # If it's not a JSON table or JSON parse failed, add as normal text paragraph
                doc.add_paragraph(final_text)
            else:
                # Fallback if the user left it completely empty
                example = row.get("Unnamed: 3", "").strip()
                if example and example != "EXAMPLE USECASE":
                    doc.add_paragraph(f"[TEMPLATE EXAMPLE]: {example}").italic = True
                else:
                    doc.add_paragraph("[No content provided for this section]")

        # Save document
        output_dir = "data/output"
        os.makedirs(output_dir, exist_ok=True)
        final_path = os.path.join(output_dir, output_filename)
        
        doc.save(final_path)
        logger.info(f"DOCX Protocol successfully saved to {final_path}")
        return final_path
