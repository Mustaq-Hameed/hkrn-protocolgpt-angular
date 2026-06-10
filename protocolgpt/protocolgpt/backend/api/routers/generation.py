from fastapi import APIRouter, Depends, BackgroundTasks, status
from pydantic import BaseModel
from typing import Optional
from uuid import UUID
from ..dependencies.uow import get_uow
from ..dependencies.auth import get_current_user
from backend.services.workflow_service import WorkflowService
from backend.repositories.unit_of_work import UnitOfWork

router = APIRouter(prefix="/api/v1/generation", tags=["AI Generation"])

# --- Cached retrieval (built once, reused across requests) --------------------
# The embedding model and FAISS index are expensive to build, and the corpus is
# static. We cache the singleton retriever/agent and memoize the FAISS index per
# exact protocol set, turning the ~90s re-embed into a one-time cost per disease.
import threading

_LOCAL_RETRIEVER = None
_FAISS_AGENT = None
_INDEX_CACHE: dict = {}
# Serialize index builds so a startup pre-warm and an inbound request can't build
# the same (expensive) index twice in parallel.
_INDEX_LOCK = threading.Lock()


def _get_local_retriever():
    global _LOCAL_RETRIEVER
    if _LOCAL_RETRIEVER is None:
        from backend.agents.retrieval.local_json_retriever import LocalJsonRetriever
        _LOCAL_RETRIEVER = LocalJsonRetriever()
    return _LOCAL_RETRIEVER


def _get_faiss_agent():
    global _FAISS_AGENT
    if _FAISS_AGENT is None:
        from backend.agents.retrieval.faiss_retriever import FAISSRetriever
        _FAISS_AGENT = FAISSRetriever()
    return _FAISS_AGENT


def _get_or_build_index(protocols):
    """Return a FAISS index for this exact protocol set, building+caching once."""
    key = "|".join(sorted(str(p.get("NCT_Number", idx)) for idx, p in enumerate(protocols)))
    if key in _INDEX_CACHE:
        return _INDEX_CACHE[key]
    with _INDEX_LOCK:
        # Re-check inside the lock: another thread may have built it while we waited.
        if key not in _INDEX_CACHE:
            _INDEX_CACHE[key] = _get_faiss_agent().process_and_index_json(protocols)
    return _INDEX_CACHE[key]


def _get_corpus_index():
    """One FAISS index over the ENTIRE corpus, built + cached once.

    Semantic search picks the disease-relevant chunks at query time, so a single
    shared index serves every disease. This keeps the cache key stable (it no
    longer depends on the per-disease search subset), which means the index can be
    pre-warmed once at startup and every generation afterwards is warm.
    """
    return _get_or_build_index(_get_local_retriever().protocols)


def prewarm_corpus_index() -> None:
    """Build the shared corpus index so the first generation after a (re)start is
    already warm — avoids the ~2 min cold-start embedding cost on the user's click."""
    try:
        from backend.core.logging import logger
        logger.info("Pre-warming corpus FAISS index…")
        _get_corpus_index()
        logger.info("Corpus FAISS index ready.")
    except Exception as exc:  # noqa: BLE001 — warm-up is best-effort
        from backend.core.logging import logger
        logger.warning(f"Index pre-warm failed (will build on first request): {exc}")


def start_prewarm() -> None:
    """Kick off the pre-warm in a daemon thread so server startup isn't blocked."""
    import threading
    threading.Thread(target=prewarm_corpus_index, name="index-prewarm", daemon=True).start()


class ProtocolGenerationRequest(BaseModel):
    indication: str
    disease_name: str
    phase: str
    nct_id: Optional[str] = None

class DocxExportRequest(BaseModel):
    disease_name: str
    ui_content_map: dict # E.g. {"1.1 Disease Background": "Final text", "2.1 Primary Objectives": "Final text"}

@router.post("/section/{section_id}/draft", status_code=status.HTTP_202_ACCEPTED)
async def trigger_draft_generation(
    section_id: UUID, 
    background_tasks: BackgroundTasks,
    uow: UnitOfWork = Depends(get_uow), 
    user: dict = Depends(get_current_user)
):
    """
    EPIC-04: Non-blocking AI Generation Trigger.
    Pushes the MAF Workflow Graph execution to a background task so the 
    Angular UI doesn't hang waiting for the 20-second LLM generation.
    """
    
    # Dispatch to FastAPI background queue (In Prod: Celery / Service Bus)
    background_tasks.add_task(WorkflowService.trigger_section_generation, uow, section_id)
    
    return {"status": "ACCEPTED", "message": "Drafting initiated in background."}

@router.post("/protocol/generate", status_code=status.HTTP_202_ACCEPTED)
async def trigger_full_protocol_generation(
    request: ProtocolGenerationRequest,
    background_tasks: BackgroundTasks
):
    """
    EPIC-05: E2E Protocol Generation Workflow.
    Accepts Indication, Disease, and Phase.
    1. Retrieval Agent queries local JSON.
    2. Fallback to CT.gov if no local data found.
    3. Recommendation Agent builds blueprint.
    4. Drafting Agent populates all 15 sections.
    5. Final output structured as DOCX.
    """
    # In a real scenario, this would pass the request dict to WorkflowService 
    # to orchestrate the entire MAF Graph logic.
    background_tasks.add_task(WorkflowService.generate_full_protocol, request.dict())
    
    return {
        "status": "ACCEPTED", 
        "message": "Protocol Generation workflow initiated. Auto-population and recommendations will be populated.",
        "inputs": request.dict()
    }

@router.post("/protocol/export-docx", status_code=status.HTTP_200_OK)
async def export_protocol_docx(request: DocxExportRequest):
    """
    Called when the user hits the 'Generate Draft' button in the UI.
    Takes all the finalized text from the 15 sections and converts it into the final formatted .docx file.
    """
    from backend.agents.drafting.docx_generator import DocxGenerator
    import os
    
    docx_agent = DocxGenerator()
    filename = f"{request.disease_name}_Final_Protocol.docx"
    
    # Generate the DOCX file
    docx_path = docx_agent.generate_protocol_document(
        output_filename=filename, 
        ui_content_map=request.ui_content_map, 
        disease=request.disease_name
    )
    
    # Return the file path so the UI knows where to download it
    return {
        "status": "SUCCESS",
        "message": "Final Word Document generated successfully.",
        "download_url": f"/api/v1/downloads/{filename}",
        "local_path": docx_path
    }

@router.post("/test-pipeline", status_code=status.HTTP_200_OK)
async def test_full_pipeline(request: ProtocolGenerationRequest):
    """
    Synchronous endpoint designed to test Retrieval, Recommendation, SoA, Schematic, and Drafting via Postman.
    """
    from backend.agents.retrieval.local_json_retriever import LocalJsonRetriever
    from backend.agents.retrieval.faiss_retriever import FAISSRetriever
    from backend.agents.recommendation.agent import RecommendationAgent
    from backend.agents.soa_builder.agent import SOABuilderAgent
    from backend.state.generation_state import GenerationState
    import uuid
    import json
    
    # 1. Retrieval
    retriever = LocalJsonRetriever()
    exact, partial = retriever.search_protocols(request.disease_name, request.phase, request.indication)
    test_results = exact if exact else partial
    
    if not test_results:
        return {"status": "ERROR", "message": "No historical protocols found."}
        
    faiss_agent = FAISSRetriever()
    vector_store = faiss_agent.process_and_index_json(test_results)
    context_str = faiss_agent.semantic_search(vector_store, query="Primary and Secondary Endpoints for Disease", top_k=5)
    
    # 2. Recommendation
    rec_agent = RecommendationAgent()
    state = GenerationState(target_section_id=uuid.uuid4())
    state.retrieved_chunks = [{"text": context_str}]
    endpoints_strategy = await rec_agent.execute(state, indication=request.disease_name, target_area="ENDPOINTS")
    
    # 3. SoA & Schematic
    soa_agent = SOABuilderAgent()
    final_state = await soa_agent.execute(state)
    
    return {
        "status": "SUCCESS",
        "retrieval": {
            "found_protocols": len(test_results),
            "faiss_chunks_generated": True,
            "sample_retrieved_context": context_str[:300] + "..."
        },
        "recommendation_endpoints": json.loads(endpoints_strategy),
        "schedule_of_activities": final_state.draft_content,
        "schematic_diagram": final_state.metadata.get("mermaid_diagram", "N/A"),
        "drafting_instructions": "To test drafting, send a POST to /api/v1/generation/protocol/export-docx with the ui_content_map payload."
    }

class UIAutoGenerateRequest(BaseModel):
    disease_name: str
    phase: str = "Phase 2"
    section_name: str
    target_area: str

class UIRegenerateRequest(BaseModel):
    disease_name: str
    current_draft: str
    selected_recommendation: str

class UIGenerateSoaRequest(BaseModel):
    disease_name: str
    phase: str = "Phase 2"
    target_area: str = "Ophthalmology"

@router.post("/ui/auto-generate", status_code=status.HTTP_200_OK)
async def ui_auto_generate(request: UIAutoGenerateRequest):
    """
    Called by Angular when 'Generate' is clicked.
    Runs Drafting and Recommendation in parallel to auto-populate the UI and show alternatives.
    """
    import asyncio
    import json
    from backend.agents.drafting.agent import DraftingAgent
    from backend.agents.recommendation.agent import RecommendationAgent
    from backend.state.generation_state import GenerationState
    import uuid

    # 1. Retrieval — shared corpus index (pre-warmed at startup). Semantic search
    # selects the disease-relevant chunks at query time.
    vector_store = _get_corpus_index()
    context_str = _get_faiss_agent().semantic_search(
        vector_store, query=f"{request.disease_name} {request.section_name}", top_k=5
    )
    
    state = GenerationState(target_section_id=uuid.uuid4())
    state.retrieved_chunks = [{"text": context_str}]
    
    # 2. Parallel Processing: Draft Text + Generate Recommendations
    draft_agent = DraftingAgent()
    rec_agent = RecommendationAgent()
    
    # Fire both async tasks simultaneously
    draft_task = draft_agent.execute(state, template_type="Acucela", section_name=request.section_name, disease=request.disease_name)
    rec_task = rec_agent.execute(state, indication=request.disease_name, target_area=request.target_area)
    
    # Wait for both to finish
    draft_state, rec_json_str = await asyncio.gather(draft_task, rec_task)
    
    return {
        "status": "SUCCESS",
        "drafted_text": draft_state.draft_content,
        "recommendations": json.loads(rec_json_str)
    }

@router.post("/ui/regenerate", status_code=status.HTTP_200_OK)
async def ui_regenerate(request: UIRegenerateRequest):
    """
    Called by Angular when the user checks a recommendation box and hits 'Regenerate'.
    Rewrites the draft exactly incorporating the user's checked recommendation.
    """
    from backend.agents.drafting.agent import DraftingAgent
    from backend.state.generation_state import GenerationState
    import uuid
    
    draft_agent = DraftingAgent()
    state = GenerationState(target_section_id=uuid.uuid4())
    state.draft_content = request.current_draft
    
    # The revision feedback forces the LLM to rewrite the draft using the checked box
    feedback = f"Please rewrite this protocol section to strictly incorporate this specific recommendation: {request.selected_recommendation}"
    
    revised_state = await draft_agent.revise(state, revision_feedback=feedback, disease=request.disease_name)

    return {
        "status": "SUCCESS",
        "drafted_text": revised_state.draft_content
    }

@router.post("/ui/generate-soa", status_code=status.HTTP_200_OK)
async def ui_generate_soa(request: UIGenerateSoaRequest):
    """
    Called by Angular when 'Generate SoA' is clicked. Returns a concise, readable
    Schedule of Activities as a single grounded LLM call (fast) for the indication.
    """
    from backend.llm.model_router.router import ModelRouter

    # Retrieval — shared corpus index (pre-warmed at startup).
    vector_store = _get_corpus_index()
    context_str = _get_faiss_agent().semantic_search(
        vector_store,
        query=f"{request.disease_name} schedule of activities visits assessments",
        top_k=6,
    )

    sys_prompt = (
        f"You are a clinical trial medical writer. Produce a concise Schedule of Activities (SoA) for a "
        f"{request.phase} study in {request.disease_name}. "
        f"Output a SINGLE clean GitHub-flavored Markdown table: study visits as the columns "
        f"(Screening, Baseline, periodic on-treatment visits, End of Treatment, Follow-up) and assessments as "
        f"the rows, using 'X' to mark when each assessment occurs. Follow the table with a short "
        f"'**Footnotes**' bullet list. Write ONLY about {request.disease_name}; do not mention any other disease. "
        f"Return readable Markdown only — no JSON and no code fences."
    )
    user_prompt = (
        f"Evidence from comparable protocols:\n{context_str}\n\n"
        f"Generate the Schedule of Activities table now."
    )
    soa_text = await ModelRouter().invoke("claude-sonnet-4-6", sys_prompt, user_prompt)

    return {"status": "SUCCESS", "soa": soa_text}
