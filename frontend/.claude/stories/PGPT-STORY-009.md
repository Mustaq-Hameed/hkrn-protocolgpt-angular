# PGPT-STORY-009: Document-Based Protocol Authoring
**EPIC:** EPIC-03 — Authoring Core
**Status:** [ ] Not Started | [ ] In Progress | [x] Complete | [ ] Has Bugs
**FR Reference:** FR-AUTH-09
**Story Points:** 13
**Sprint:** 9
**Priority:** P0

## Goal
Convert the field-based subsection editor into a **document-based** experience (Clinical Scribe
style): one subsection = **one rich-text editor**. The Excel topic lists are **generation guidance
for the AI**, not separate UI editors.

## Done Criteria
- [x] Every numbered subsection contains **exactly one editor** (no nested topic editors).
- [x] **Generate** + **Ask AI** buttons per subsection (unchanged).
- [x] **Generate** produces a **single narrative** for the active subsection (weaving the topics).
- [x] No field-builder / question-by-question authoring for §1–§15.
- [x] Excel topics (Pathophysiology, Disease Staging, …) are used **internally by the AI only**.
- [x] Editor is editable + **autosaves**; one editor per subsection.
- [x] Applies to **Sections 1–15**; Study Information stays a form (it is study metadata, not a document).

## What changed
- `ProtocolGenerationService` → **`subsectionNarrative(section, subsection, values, variant)`**: one
  study-grounded narrative that incorporates the subsection's topic labels as guidance (removed the
  per-field drafting + bulk `generate()`).
- `ProtocolAiStore.accept` now writes the narrative to a **single content key** (the subsection id),
  autosaves, and marks the subsection complete (no per-field writes).
- `AiContextService.currentContent` reads the single subsection content key.
- `section-editor` renders **one `pgpt-rich-text-editor`** per numbered subsection (title · Generate ·
  Ask AI · inline recommendation · editor). Study Information keeps `field-renderer` inputs.

## Files Modified
| File | Action |
|---|---|
| `services/protocol-generation.service.ts` (+spec) | Rewritten → `subsectionNarrative()` |
| `stores/protocol-ai.store.ts` (+spec) | Accept writes the single content key |
| `services/ai-context.service.ts` (+spec) | `currentContent` from the single content key |
| `components/section-editor/*` (+spec) | One rich editor per numbered subsection |

## Excel interpretation rule
`subsection.fields` are **topics / content guidance**, not UI fields. They feed
`subsectionNarrative()` (the generated prose names each topic) and are not rendered as editors for
§1–§15.

## Known Issues / Bugs
| # | Description | Severity | Status |
|---|---|---|---|
| 1 | Generated narrative is MockAI (deterministic, study-grounded); production swaps in the LLM behind the same contract. | Low | Open |
| 2 | Subsections with originally-structured fields (e.g. §3.5 enrollment numbers) are now prose; capture the numbers in the narrative. | Low | Open |
| 3 | "Completed" still in-memory (`ProtocolAiStore`); not yet reflected in the left-nav dots. | Low | Open |

## Review Log
| Date | Action | Result |
|---|---|---|
| 2026-06-10 | Document-based authoring (one editor per subsection; topics → AI guidance) | — |
| 2026-06-10 | Build / lint / test | `ng build` ✓ · `ng lint` ✓ · `ng test` ✓ 165/165 |
