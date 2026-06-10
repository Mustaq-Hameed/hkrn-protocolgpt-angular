from backend.state.review_state import CritiqueItem

class QualityScorer:
    """
    Aggregates the unstructured JSON responses from the Reviewers into strongly-typed 
    Pydantic CritiqueItems, enforcing severity escalation rules.
    """
    
    def assess_severity(self, raw_critiques: list) -> list[CritiqueItem]:
        validated_items = []
        for crit in raw_critiques:
            severity = str(crit.get("severity", "MINOR")).upper()
            if severity not in ["MINOR", "MAJOR", "BLOCKING"]:
                severity = "MINOR"
                
            item = CritiqueItem(
                severity=severity,
                comment=crit.get("comment", "Unknown Issue"),
                resolved=False
            )
            validated_items.append(item)
            
        return validated_items
