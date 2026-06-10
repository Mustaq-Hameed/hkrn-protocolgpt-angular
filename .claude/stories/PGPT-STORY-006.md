# PGPT-STORY-006: Structured Study Information + Protocol Generation Service + Sidebar IA
**EPIC:** EPIC-03 — Authoring Core
**Status:** [ ] Not Started | [ ] In Progress | [x] Complete | [ ] Has Bugs
**FR Reference:** FR-AUTH-06
**Story Points:** 8
**Sprint:** 7

## Goal
Organize Study Information into structured input groups, extract protocol generation into a dedicated
`ProtocolGenerationService` (MockAI now, LLM later), and restructure the application sidebar IA with a
persisted collapse state.

## Acceptance Criteria
- [x] Study Information is organized into 5 sub-sections: **Protocol Basics**, **Investigational Product**, **Population**, **Endpoints**, **Source Documents**.
- [x] Each sub-section renders its specified fields with appropriate types (text/textarea/select/number + file uploads for source documents).
- [x] **Generate Protocol** is handled by `ProtocolGenerationService.generate()` (mode `MockAI`, futureMode `LLM`); the store delegates to it.
- [x] Generation reads the new `si.*` study inputs and drafts every field across §1–§15, marking them in-review and Study Information approved.
- [x] Sidebar **Authoring** group is **Study Information** + **Protocol Sections**; Clinical and Governance groups retained.
- [x] Sidebar collapse state is **persisted** (localStorage) at the documented widths (280 / 72).

## Files Created / Modified
| File | Type | Action |
|---|---|---|
| `.claude/stories/PGPT-STORY-006.md` | Story | Created |
| `src/app/features/authoring/services/protocol-generation.service.ts` (+spec) | Service | Created |
| `src/app/features/authoring/data/protocol-sections.data.ts` | Data | Modified (5 Study Information sub-sections; new `si.*` fields) |
| `src/app/features/authoring/stores/authoring.store.ts` | Store | Modified (delegates generation to the service) |
| `src/app/shared/layouts/sidebar/nav.config.ts` | Config | Modified (Authoring: Study Information + Protocol Sections) |
| `src/app/core/services/layout.service.ts` (+spec) | Service | Modified (persisted sidebar collapse) |
| `src/app/.../protocol-editor.page.spec.ts`, `sidebar.component.spec.ts` | Spec | Modified (new field ids + labels) |

## Implementation Notes
`ProtocolGenerationService` owns the study→protocol drafting: it normalizes Study Information into a
`StudyInformation` model (with fallbacks), then narrates text/rich_text fields, seeds repeater rows
(criteria, references), picks first options for selects, and maps estimated enrollment to numeric
totals. `mode = 'MockAI'`; the production path swaps in the FastAPI agent SSE flow behind the same
`generate(sections, values, statuses)` contract. `AuthoringStore.generateProtocol()` injects the
service and patches the result. Sidebar collapse persists via a `LayoutService` effect → localStorage
(a UI preference, exempt from Rule 6.1.5 which governs auth tokens).

## Known Issues / Bugs
| # | Description | Severity | Status |
|---|---|---|---|
| 1 | "Study Information" and "Protocol Sections" both route to `/protocol-studio` (one workspace, two entry points). | Low | Open |
| 2 | Source Documents uploads use the feature-flagged placeholder control (no real transfer yet). | Low | Open |

## Review Log
| Date | Action | Result |
|---|---|---|
| 2026-06-10 | Restructure Study Information + extract ProtocolGenerationService + sidebar IA | — |
| 2026-06-10 | Build / lint / test | `ng build` ✓ · `ng lint` ✓ · `ng test` ✓ 154/154 |
