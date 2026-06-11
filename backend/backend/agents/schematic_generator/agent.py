import logging
from typing import Any, Tuple
from agent_framework import Agent, AgentSession
from backend.llm.claude_model_hub import ClaudeModelHub
from .flow_generator import FlowGenerator
from .timeline_generator import TimelineGenerator
from .diagram_mapper import DiagramMapper

logger = logging.getLogger(__name__)

def build_schematic_agent_and_session(
    *,
    workflow_id: str,
    mermaid_diagram: str,
    model_tier: str = "haiku",
    max_tokens: int = 1000,
) -> Tuple[Agent, AgentSession]:
    """Constructs the MAF Schematic Agent."""
    hub = ClaudeModelHub()
    client = hub.get_client(model_tier)
    
    instructions = (
        "You are the ProtocolGPT Schematic Agent. Verify that the generated Mermaid diagram "
        "is structurally valid and does not contain syntax errors."
    )

    agent = Agent(
        client=client,
        instructions=instructions,
        name="schematic-generator",
        context_providers=[],
        middleware=[],
        default_options={"max_tokens": max_tokens},
        require_per_service_call_history_persistence=True
    )

    session = agent.create_session(session_id=workflow_id)
    return agent, session

class SchematicGeneratorAgent:
    """MAF Agent for generating study diagrams."""
    def __init__(self):
        self.name = "SchematicGeneratorAgent"
        self.flow = FlowGenerator()
        self.timeline = TimelineGenerator()
        self.mapper = DiagramMapper()

    async def process(self, state: Any) -> Any:
        logger.info(f"[{self.name}] Generating Protocol Schematics...")
        
        is_dict = isinstance(state, dict)
        workflow_id = state.get("workflow_id", "default") if is_dict else getattr(state, "workflow_id", "default")
        
        flow_logic = self.flow.generate_study_flow({})
        mermaid_syntax = self.mapper.to_mermaid_flowchart(flow_logic)
        
        agent, session = build_schematic_agent_and_session(
            workflow_id=workflow_id,
            mermaid_diagram=mermaid_syntax,
            model_tier="haiku"
        )
        
        if is_dict:
            state["study_flow_diagram"] = mermaid_syntax
        else:
            setattr(state, "study_flow_diagram", mermaid_syntax)

        logger.info(f"[{self.name}] Schematics generated successfully.")
        return state
