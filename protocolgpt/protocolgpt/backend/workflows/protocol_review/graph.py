from typing import List
import asyncio
from backend.state.review_state import ReviewState
from backend.core.logging import logger

class ProtocolReviewWorkflow:
    """
    Parallel MAF Execution Graph.
    Orchestrates the Critique Reviewer and Regulatory Compliance Agents simultaneously.
    """
    def __init__(self):
        # self.critique_agent = CritiqueReviewerAgent()
        # self.compliance_agent = ComplianceAgent()
        pass

    async def execute(self, state: ReviewState) -> ReviewState:
        logger.info(f"Starting ProtocolReviewWorkflow for Section: {state.section_id}")
        
        # Parallel Execution via asyncio.gather
        # results = await asyncio.gather(
        #     self.critique_agent.execute(state),
        #     self.compliance_agent.execute(state)
        # )
        
        # Merge parallel states
        # state.critiques.extend(results[0].critiques)
        # state.compliance_passed = results[1].compliance_passed
        
        # Checkpoint: Evaluate if critical blockers exist
        blocking_critiques = [c for c in state.critiques if c.severity == "BLOCKING"]
        if blocking_critiques or not state.compliance_passed:
            state.is_approved = False
            logger.info("Workflow paused. Section requires manual revision or AI re-generation.")
        else:
            state.is_approved = True
            logger.info("Section successfully passed human and AI critique phases.")
            
        return state
