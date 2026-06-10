class DiagramMapper:
    """Maps the flow and timeline logic into Mermaid.js format for the UI."""
    def to_mermaid_flowchart(self, study_flow: str) -> str:
        parts = study_flow.split(" -> ")
        mermaid = "graph TD\n"
        for i in range(len(parts) - 1):
            mermaid += f'    {i}["{parts[i]}"] --> {i+1}["{parts[i+1]}"]\n'
        return mermaid
