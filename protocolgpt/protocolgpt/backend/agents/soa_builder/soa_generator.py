from backend.core.logging import logger
from backend.llm.response_parser.parser import ResponseParser
from .visit_scheduler import VisitScheduler
from .window_calculator import WindowCalculator
from .procedure_mapper import ProcedureMapper
from .assessment_mapper import AssessmentMapper
from .dependency_engine import DependencyEngine
import json

class SOAGenerator:
    """
    Orchestrates the sequential assembly of the Schedule of Activities Matrix.
    """
    def __init__(self):
        self.visits = VisitScheduler()
        self.windows = WindowCalculator()
        self.procedures = ProcedureMapper()
        self.assessments = AssessmentMapper()
        self.dependencies = DependencyEngine()

    async def generate_matrix(self, context: str) -> str:
        logger.info("Starting sequential SoA assembly pipeline.")
        
        # 1. Schedule Visits
        visits_raw = await self.visits.schedule_visits(context)
        
        # 2. Add Windows
        visits_with_windows = await self.windows.calculate_windows(visits_raw, context)
        
        # 3. Map Procedures
        procedures_mapped = await self.procedures.map_procedures(visits_with_windows, context)
        
        # 4. Granular Assessments
        final_soa_json_str = await self.assessments.map_assessments(procedures_mapped, context)
        
        # 5. Dependency Logic (mock parse)
        try:
            # We strip markdown tags dynamically using a fast JSON loader
            clean_str = final_soa_json_str.strip()
            if clean_str.startswith("```json"): clean_str = clean_str[7:]
            if clean_str.endswith("```"): clean_str = clean_str[:-3]
            
            matrix_dict = json.loads(clean_str)
            validated_matrix = self.dependencies.resolve_dependencies(matrix_dict)
            return json.dumps(validated_matrix)
        except Exception as e:
            logger.warning(f"Dependency engine bypassed due to JSON parse error: {e}")
            return final_soa_json_str
