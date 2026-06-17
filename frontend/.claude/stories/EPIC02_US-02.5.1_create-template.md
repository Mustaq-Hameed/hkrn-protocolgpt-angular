# US-02.5.1: Create a new template (no technical assistance)

**EPIC:** EPIC-02 — Template Library
**Status:** [ ] Not Started | [ ] In Progress | [x] Complete | [ ] Has Bugs
**FR Reference:** FR-TPL-01 (Create template)
**Story Points:** 3
**Sprint:** —

> As a UI engineer I want a user interface to create a new template so that I can
> define protocol structures without technical assistance.

## Acceptance Criteria
- [x] AC-1 A **Create Template** option is available on the template management page (`New template` action on the Templates library header opens the dialog).
- [x] AC-2 The form lets the user enter a **template name**.
- [x] AC-3 The form lets the user enter a **description**.
- [x] AC-4 Valid details **save/store** the template (emits `NewTemplateInput` → `TemplateStore.addTemplate`, persisted to the library + localStorage).
- [x] AC-5 Missing/invalid input shows **field-level validation messages** explaining the issue (name, description, version, sections).

## Implementation Notes
Built on the existing `pgpt-template-create-modal` (reactive form). Enhancements:
- Validation extended to every required field with human-readable copy (`MESSAGES`); `showError()` + `errorFor()` drive per-field `.pgpt-field__error` messages and a red `--error` input state.
- Modernised dialog: gradient document-add icon, title/subtitle, close (×) button, Escape-to-close, description character counter (x/280), required `*` markers, responsive two-column rows.
- Primary action renamed to **Create template** with a check icon. Save path and outputs (`created` / `cancelled`) unchanged.

## Files Created / Modified
| File | Type | Action |
|---|---|---|
| `features/templates/components/template-create-modal/*` (+ spec) | Component | Modified (validation + redesign) |
| `.claude/stories/EPIC02_US-02.5.1_create-template.md` | Story | Created |

## Review Log
| Date | Action | Result |
|---|---|---|
| 2026-06-15 | Create-template validation + redesign (modal); preview Export dropdown (PDF/Word) | Build ✓ · Lint ✓ · unit tests ✓ |
| 2026-06-15 | Reworked into a **full-page split-view designer** (`templates/new` → `TemplateCreatePage`): left "Protocol Blueprint" form + right live "Draft summary & preview" card; top bar with Discard / Publish Template; live name→title, category/phase/sections chips, standard-section preview + "+N more", define custom sections. "New template" button now routes here; old modal removed. | Build ✓ · Lint ✓ · 254/254 tests ✓ |
