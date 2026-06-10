# PGPT-STORY-007: Fullscreen AI Protocol Copilot Workspace
**EPIC:** EPIC-03 — Authoring Core
**Status:** [ ] Not Started | [ ] In Progress | [x] Complete | [ ] Has Bugs
**FR Reference:** FR-AUTH-07
**Story Points:** 21
**Sprint:** 8
**Priority:** P0

## Goal
Replace the AI drawer/popup with a dedicated **fullscreen AI workspace** (Cursor Agent / Claude
Artifacts / ChatGPT Canvas style). Everything is scoped to the active subsection; the protocol
editor is untouched and preserved underneath.

## Done Criteria
- [x] Floating AI button opens a **fullscreen workspace** (covers the full application viewport).
- [x] Workspace header shows **Current Section + Current Subsection** (with a subsection switcher).
- [x] **Recommendation card** at top; **Accept** writes subsection content + autosaves; **Regenerate** produces an alternative.
- [x] **Chat** operates on the **active subsection only** (subsection-scoped threads + 8 quick prompts).
- [x] **Back to protocol** closes the workspace; editor state + scroll are preserved (editor stays mounted underneath).
- [x] **No drawer / popup / split-screen** implementation remains; **no editor width reduction**.
- [x] AI knows: Study Information, Active Section, Active Subsection, Current Content, Project Metadata.

## Removed
Right-side drawer · floating popup chat · split-screen AI layout · Generate/Rewrite/Improve/Summarize button panels · AI sidebar (deleted `ai-assistant-drawer` + `ai-assistant-fab`).

## Future hooks (preserved, not rendered)
Citations · Guardrails · Critique · Confidence Scores · Review Workflow · Compliance Validation —
types/stores remain (`ai.model`, `AiGenerationStore`) but are not rendered in the workspace.

## Files Created
| File | Type |
|---|---|
| `models/subsection-context.model.ts` | Model (`SubsectionContext`, `ChatMessage`) |
| `services/ai-context.service.ts` (+spec) | Service (context assembly) |
| `services/protocol-generation.service.ts` | +`recommendation()` / `subsectionValues()` |
| `stores/protocol-ai.store.ts` (+spec) | SignalStore (workspace/subsection/chat) |
| `components/floating-ai-button/*` (+spec) | FAB |
| `components/recommendation-card/*` (+spec) | Recommendation + Accept/Regenerate |
| `components/protocol-chat/*` (+spec) | Subsection chat + quick prompts |
| `pages/ai-workspace.page.*` (+spec) | Fullscreen overlay (lazy `@defer` chunk) |
| `pages/protocol-editor.page.*` | Rewired (FAB + lazy workspace) |

## Implementation Notes
`ProtocolAiStore` holds workspaceOpen, activeSubsectionId, the recommendation (with a `variant`
counter for Regenerate), and per-subsection chat threads. `AiContextService` assembles the
`SubsectionContext` from `AuthoringStore` + `ProjectStore`. `ProtocolGenerationService.recommendation()`
and `subsectionValues()` provide MockAI drafting; **Accept** writes drafted values via
`AuthoringStore.setValue` + `save()`. The workspace is `position: fixed; inset: 0` above the shell and
is lazy-loaded via `@defer (on immediate)`; the editor remains mounted beneath it so scroll/state are
preserved on Back.

## Known Issues / Bugs
| # | Description | Severity | Status |
|---|---|---|---|
| 1 | Recommendation/chat are MockAI (deterministic, study-grounded); production swaps in the LLM via the same service contract. | Low | Open |
| 2 | Accept drafts all of the subsection's fields from study inputs (does not merge with manual edits). | Low | Open |

## Review Log
| Date | Action | Result |
|---|---|---|
| 2026-06-10 | Fullscreen AI workspace; removed drawer/popup | — |
| 2026-06-10 | Build / lint / test | `ng build` ✓ (workspace lazy chunk 43 kB) · `ng lint` ✓ · `ng test` ✓ 169/169 |
