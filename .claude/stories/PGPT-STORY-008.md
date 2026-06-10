# PGPT-STORY-008: Subsection-by-Subsection AI Authoring + Docked Chat
**EPIC:** EPIC-03 — Authoring Core
**Status:** [ ] Not Started | [ ] In Progress | [x] Complete | [ ] Has Bugs
**FR Reference:** FR-AUTH-08
**Story Points:** 13
**Sprint:** 9
**Priority:** P0

## Goal
Generate protocol content **one subsection at a time** (not the whole protocol after Study
Information). Per the user's reference (Antigravity), the AI chat is a **docked right panel** that
narrows the editor — not a fullscreen/separate-page experience.

## Decision (clarified with the user)
The STORY-007 JSON said `aiWorkspace: Fullscreen`, but the user's note + Antigravity screenshot
asked for a docked panel ("no separate page"). Chosen: **inline recommendation + docked chat**.

## Done Criteria
- [x] Study Information **does not** generate the full protocol (context only).
- [x] Protocol structure loads after Study Information; **subsections start empty**.
- [x] **Generate works per subsection** — drafts only that subsection.
- [x] **Recommendation appears inline** after generation, with **Accept / Regenerate**.
- [x] **Accept** updates the subsection editor, autosaves, and **marks it completed**.
- [x] **Ask AI** opens a **subsection-scoped docked chat** (right panel; editor narrows, not covered).
- [x] No bulk "Generate Entire Protocol" / "Auto Populate Full Protocol" remains.
- [x] Every numbered subsection header shows **Generate + Ask AI**.

## Removed
Bulk "Generate protocol sections" button + `AuthoringStore.generateProtocol()` · the fullscreen
`ai-workspace.page` and global `floating-ai-button` (STORY-007).

## Files
| File | Action |
|---|---|
| `components/section-editor/*` | Rewritten — self-contained; per-subsection Generate/Ask AI + inline recommendation + completed badge |
| `components/ai-chat-panel/*` (+spec) | Created — docked right chat (Antigravity-style), subsection-scoped |
| `stores/protocol-ai.store.ts` (+spec) | Rewritten — per-subsection recommendations/completed + docked chat state |
| `pages/protocol-editor.page.*` | Rewired — nav · editor · docked chat grid column; no FAB/fullscreen |
| `stores/authoring.store.ts` | Removed `generateProtocol` (+ unused lock/review methods) |
| `services/protocol-generation.service.ts` | `recommendation()` / `subsectionValues()` drive per-subsection drafting |
| `pages/ai-workspace.page.*`, `components/floating-ai-button/*` | Deleted |

## Implementation Notes
`section-editor` reads the active section from `AuthoringStore` and renders each **leaf subsection**
with its own header (Generate / Ask AI), inline `recommendation-card`, and fields. `ProtocolAiStore`
holds per-subsection `recommendations`, `completed`, and the docked-chat state (`chatOpen`,
`chatSubsectionId`, per-subsection threads). **Generate** → `recommendation()`; **Accept** →
`subsectionValues()` written via `AuthoringStore.setValue` + `save()`, marks completed, clears the
card. **Ask AI** → `openChat(subsectionId)`; the page adds a 380px chat column (editor just narrows).
The chat panel + recommendation card are MockAI (deterministic, study-grounded); production swaps in
the LLM behind the same service contract.

## Future hooks (preserved, not rendered)
Critique · Citations · Guardrails · Review Workflow · Compliance Validation — types/stores remain.

## Known Issues / Bugs
| # | Description | Severity | Status |
|---|---|---|---|
| 1 | Accept drafts all of the subsection's fields from study inputs (does not merge with manual edits). | Low | Open |
| 2 | "Completed" is tracked in `ProtocolAiStore` (in-memory); not yet reflected in the left-nav dots. | Low | Open |

## Review Log
| Date | Action | Result |
|---|---|---|
| 2026-06-10 | Subsection-by-subsection generation; docked chat; removed fullscreen + bulk generate | — |
| 2026-06-10 | Build / lint / test | `ng build` ✓ (chat panel lazy chunk 26 kB) · `ng lint` ✓ · `ng test` ✓ 164/164 |
