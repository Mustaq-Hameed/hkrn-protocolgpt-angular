# PGPT-STORY-004: Study Information Driven Protocol Generation
**EPIC:** EPIC-03 — Core section editor
**Status:** [ ] Not Started | [x] In Progress | [ ] Complete | [ ] Has Bugs
**FR Reference:** FR-03-04
**Story Points:** 5
**Sprint:** 1

## Acceptance Criteria
- [ ] Front matter is renamed to Study Information and presented as the user input area.
- [ ] Clicking Generate auto-populates the remaining protocol sections from Study Information inputs.
- [ ] AI Assistant appears as a bottom-right icon and opens as a pop-up panel.
- [ ] Critique, Citations, Guardrails, and lock controls are hidden for now.
- [ ] Protocol Studio section rail supports a collapse button that reduces it to icons only.

## Files Created / Modified
| File | Type | Action |
|---|---|---|
| `src/app/features/authoring/pages/protocol-editor.page.ts` | Page | Modified |
| `src/app/features/authoring/pages/protocol-editor.page.html` | Template | Modified |
| `src/app/features/authoring/pages/protocol-editor.page.scss` | Styles | Modified |
| `src/app/features/authoring/components/section-nav/section-nav.component.ts` | Component | Modified |
| `src/app/features/authoring/components/section-nav/section-nav.component.html` | Template | Modified |
| `src/app/features/authoring/components/section-nav/section-nav.component.scss` | Styles | Modified |
| `src/app/features/authoring/components/section-editor/section-editor.component.*` | Component | Modified |
| `src/app/features/authoring/components/ai-suggestion-panel/ai-suggestion-panel.component.*` | Component | Modified |
| `src/app/features/authoring/stores/authoring.store.ts` | Store | Modified |
| `src/app/features/authoring/data/protocol-sections.data.ts` | Data | Modified |

## Implementation Notes
Study Information seeds deterministic draft content for protocol sections in the SignalStore. The editor remains standalone and OnPush, using signals for UI state.

## API Contracts
- No backend API contract changes; local prototype generation only.

## Known Issues / Bugs
| # | Description | Severity | Status |
|---|---|---|---|
| 1 | Generated content is deterministic placeholder content until backend AI generation is wired. | Low | Open |

## Review Log
| Date | Action | Result |
|---|---|---|
| 2026-06-10 | Initial implementation | In progress |
