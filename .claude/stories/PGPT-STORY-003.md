# PGPT-STORY-003: Protocol Editor — Full ICH E6(R3) Section & Subsection Scaffold
**EPIC:** EPIC-03 — Authoring Core
**Status:** [ ] Not Started | [ ] In Progress | [x] Complete | [ ] Has Bugs
**FR Reference:** FR-AUTH-03
**Story Points:** 13
**Sprint:** 6

## Acceptance Criteria
- [x] AC-01 — Left nav renders Front Matter group + all 15 numbered sections with status dot, lock icon, agent badge, and a completion progress bar.
- [x] AC-02 — Section editor canvas renders H1 + description, each subsection as H2 (children as H3), every field through the single `pgpt-field-renderer`.
- [x] Compliance ribbon (sticky) shows status pill, lock state, version, autosave indicator.
- [x] AI suggestion panel renders Generate / Critique / Citations / Guardrails tabs.
- [x] Three-panel layout at 1440px, collapses correctly ≤1024px (AI drops ≤1024, nav ≤768).
- [x] No hardcoded content — everything driven from `protocol-sections.data.ts`.
- [x] OnPush on every component; state via `AuthoringStore` (NgRx SignalStore).

## Files Created / Modified
| File | Type | Action |
|---|---|---|
| `.claude/stories/PGPT-STORY-003.md` | Story | Created |
| `src/app/features/authoring/models/protocol-template.model.ts` | Model | Created |
| `src/app/features/authoring/data/protocol-sections.data.ts` | Data | Created |
| `src/app/features/authoring/stores/authoring.store.ts` | Store | Created |
| `src/app/features/authoring/components/field-renderer/*` | Component | Created |
| `src/app/features/authoring/components/section-nav/*` | Component | Rewritten |
| `src/app/features/authoring/components/section-editor/*` | Component | Rewritten |
| `src/app/features/authoring/components/ai-suggestion-panel/*` | Component | Rewritten |
| `src/app/features/authoring/pages/protocol-editor.page.*` | Page | Rewritten |
| `src/app/features/authoring/components/section-editor/rich-text-editor/*` | Component | Created (lazy `@defer`) |
| `src/styles/protocol-tokens.scss` | Styles | Created |
| `src/styles/components.scss` | Styles | Modified (global `.pgpt-switch`) |
| `src/styles.scss` | Styles | Modified (import protocol-tokens) |

## Implementation Notes
Data-driven editor: the full ICH E6(R3) template (Front Matter + §1–§15) lives in
`protocol-sections.data.ts`, typed by `protocol-template.model.ts`. `AuthoringStore`
holds the static template plus per-field values, per-section status/lock, and autosave
state in signals. `pgpt-field-renderer` maps each `FieldType` to a widget; rich_text
defers its richer editor until an edit lock is acquired (ARCH §6.4). The SoA grid is
embedded for §8.1 via `pgpt-soa-grid`.

## API Contracts
- Static template (no API). Production hydrates field values via
  **GET** `/api/v1/projects/{id}/sections` and persists via **PUT** `/api/v1/sections/{id}`.

## Known Issues / Bugs
| # | Description | Severity | Status |
|---|---|---|---|
| 1 | `onAccept` inserts AI draft via toast only — does not yet target a specific rich_text field. | Low | Open |
| 2 | rich_text uses a styled surface; full ProseMirror integration is deferred (lazy chunk wired). | Low | Open |

## Review Log
| Date | Action | Result |
|---|---|---|
| 2026-06-10 | Initial implementation | — |
| 2026-06-10 | Build / lint / test | `ng build` ✓ · `ng lint` ✓ all files pass · `ng test` ✓ 148/148 |
| 2026-06-10 | Final review | Pass — 22 sections (7 Front Matter + §1–§15) render data-driven; 3-panel layout + tabs + sticky ribbon verified |
