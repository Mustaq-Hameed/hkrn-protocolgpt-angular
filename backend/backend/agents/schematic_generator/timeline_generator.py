from typing import Dict, Any

class TimelineGenerator:
    """Generates the patient journey timeline."""
    def generate_timeline(self, soa_matrix: Dict[str, Any]) -> str:
        return "Day -28 (Screening) -> Day 0 (Baseline) -> Week 4 -> Week 8 -> Week 12 (EoS)"
