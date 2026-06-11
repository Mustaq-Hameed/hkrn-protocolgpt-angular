# PGPT-STORY-005: Enterprise Protocol Studio Redesign
**EPIC:** EPIC-03 — Authoring Core
**Status:** [ ] Not Started | [ ] In Progress | [x] Complete | [ ] Has Bugs
**FR Reference:** FR-AUTH-05
**Story Points:** 13
**Sprint:** 7
**Priority:** P0

## Goal
Transform Protocol Studio into an enterprise clinical protocol authoring experience where
**Study Information drives AI generation of the full protocol**.

## Workflow
1. User opens **Study Information** (the first nav item).
2. User enters protocol inputs (title, indication, phase, design, enrollment, endpoints, …).
3. User uploads optional source documents.
4. User clicks **Generate protocol sections**.
5. AI generates the protocol.
6. Sections §1–§15 auto-populate from the study inputs.
7. User reviews and edits the generated content.

## Non-Goals (removed from the studio)
Review workflow · Lock baseline · Compliance validation · Citation panel · Critique panel · Guardrails panel.

## Acceptance Criteria
- [x] Front Matter collapses to a single **Study Information** input section + §1–§15 (16 nav items).
- [x] Study Information captures the study inputs and an optional **Source Documents** upload.
- [x] **Generate protocol sections** (shown only on Study Information) populates every field in §1–§15 from the study inputs and marks them in-review.
- [x] Numbered sections show a "Generated from Study Information" note (no per-section generate button).
- [x] AI assistant is a **floating popover** toggled by a button — no Citations / Critique / Guardrails tabs.
- [x] Section nav is **collapsible**.
- [x] No lock toggle, compliance ribbon lock state, or inline guardrail callouts.

## Files Created / Modified
| File | Type | Action |
|---|---|---|
| `.claude/stories/PGPT-STORY-005.md` | Story | Created |
| `src/app/features/authoring/data/protocol-sections.data.ts` | Data | Modified (Study Information section + source-docs upload) |
| `src/app/features/authoring/stores/authoring.store.ts` | Store | Modified (`generateProtocol`, study-info → section drafting) |
| `src/app/features/authoring/components/section-nav/*` | Component | Modified (collapsible) |
| `src/app/features/authoring/components/section-editor/*` | Component | Modified (Generate button, lock/guardrails removed) |
| `src/app/features/authoring/components/ai-suggestion-panel/*` | Component | Modified (tabs removed) |
| `src/app/features/authoring/pages/protocol-editor.page.*` | Page | Modified (floating assistant, collapsible nav) |

## Implementation Notes
`AuthoringStore.generateProtocol()` reads the Study Information values, builds a `StudyInformation`
view model (with sensible fallbacks for blank inputs), and drafts a value for every field across
§1–§15 — narrative text for text/rich_text, seeded rows for repeaters, first option for selects,
enrollment for numeric totals — then flips those sections to `in_review`. Front Matter is skipped
(it is the input, not generated output). The `draftText` narrative includes the study title so a
study identified by title alone still surfaces it in the generated copy.

## API Contracts
- Static template + client-side generation (no API in the foundation build). Production routes the
  Generate action through the FastAPI agent SSE endpoint (ARCH §8.3).

## Known Issues / Bugs
| # | Description | Severity | Status |
|---|---|---|---|
| 1 | Source Documents upload is the feature-flagged placeholder control (no real file transfer yet). | Low | Open |
| 2 | `dismissGuardrail`/`isDismissed` remain on `SectionEditorComponent` as dead code after guardrail removal. | Trivial | Open |

## Review Log
| Date | Action | Result |
|---|---|---|
| 2026-06-10 | Refactor toward Study-Information-driven generation | — |
| 2026-06-10 | Fix: include study title in generated narrative; realign section-editor spec | `ng test` 149/149 |
| 2026-06-10 | Build / lint / test | `ng build` ✓ · `ng lint` ✓ · `ng test` ✓ 149/149 |
