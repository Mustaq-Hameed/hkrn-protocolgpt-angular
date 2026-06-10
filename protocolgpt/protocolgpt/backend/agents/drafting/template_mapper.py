from typing import Dict

class TemplateMapper:
    """
    EPIC-02: Maps target sections to explicit regulatory authoring instructions 
    based on the selected template (ICH M11 or NIH-FDA).
    """
    
    def get_section_guidance(self, template_type: str, section_name: str) -> str:
        # In a full deployment, these guidelines would be pulled from the authoring_templates DB.
        ich_m11_guidance = {
            "Objectives and Endpoints": "Strictly map primary objectives to primary endpoints. Ensure estimands are defined per ICH E9(R1).",
            "Eligibility Criteria": "List inclusion criteria first, followed by exclusion criteria. Use bulleted lists. Avoid compound sentences."
        }
        
        nih_fda_guidance = {
            "Objectives and Endpoints": "Clearly define the primary hypothesis. Detail exploratory endpoints separately.",
            "Eligibility Criteria": "Use NIH standard demographic inclusion language. Specify reproductive risk criteria explicitly."
        }
        
        if template_type.upper() == "ICH_M11":
            return ich_m11_guidance.get(section_name, "Adhere to standard ICH M11 clinical formatting.")
        elif template_type.upper() == "NIH_FDA":
            return nih_fda_guidance.get(section_name, "Adhere to standard NIH/FDA clinical formatting.")
        else:
            return "Adhere to general GCP clinical formatting."
