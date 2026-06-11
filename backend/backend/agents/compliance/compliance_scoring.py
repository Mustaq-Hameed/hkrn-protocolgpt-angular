from typing import Dict, Any, List
from .ich_e6_validator import ICHE6Validator
from .ich_m11_validator import ICHM11Validator
from .fda_validator import FDAValidator
from .ema_validator import EMAValidator
from .gcp_validator import GCPValidator

class ComplianceScorer:
    """
    Executes the suite of static regulatory validators and aggregates the results.
    """
    def __init__(self):
        self.e6 = ICHE6Validator()
        self.m11 = ICHM11Validator()
        self.fda = FDAValidator()
        self.ema = EMAValidator()
        self.gcp = GCPValidator()

    def evaluate_protocol(self, full_text: str, section_names: List[str]) -> Dict[str, Any]:
        """
        Runs all validators on the provided text and section metadata.
        Returns a rolled-up compliance report.
        """
        results = [
            self.e6.validate(full_text),
            self.m11.validate(section_names),
            self.fda.validate(full_text),
            self.ema.validate(full_text),
            self.gcp.validate(full_text)
        ]
        
        all_errors = []
        failed_count = 0
        warning_count = 0
        
        for res in results:
            if res["status"] == "failed":
                failed_count += 1
                all_errors.extend(res["errors"])
            elif res["status"] == "warning":
                warning_count += 1
                all_errors.extend(res["errors"])
                
        # Calculate a mock compliance score (100 is perfect, subtract 15 for fail, 5 for warning)
        score = 100 - (failed_count * 15) - (warning_count * 5)
        
        return {
            "score": max(0, score),
            "is_compliant": failed_count == 0,
            "errors": all_errors,
            "details": results
        }
