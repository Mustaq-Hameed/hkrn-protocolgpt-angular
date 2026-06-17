# US-02.4.1: Template Preview (read-only)

**EPIC:** EPIC-02 — Template Library
**Status:** [ ] Not Started | [ ] In Progress | [x] Complete | [ ] Has Bugs
**FR Reference:** FR-TPL-04 (Preview before publish)
**Story Points:** 8
**Sprint:** —

## Acceptance Criteria
- [ ] AC-1 Preview action in the template builder opens a dedicated, read-only preview route that renders the full template + metadata (name, description, type, version, status).
- [ ] AC-2 Sections render in configured sequence: number, title, description, single/multi-column, nested groups, visual separation.
- [ ] AC-3 Fields render by type (text, textarea, number, date, dropdown, radio, checkbox, multi-select, email, phone, file upload, signature, rich text, custom) honouring visibility, required, validation, default value, label, help text, order.
- [ ] AC-4 Read-only: no drag/drop, edits, deletes, saves, config panels, edit icons, or property drawers. Allowed: scroll, expand/collapse, navigate back, publish.
- [ ] Sticky header with Back / Publish / Close; responsive (≤1400px desktop, tablet, mobile).
- [ ] Empty states (no sections / no fields), skeleton loading, and an error state with Retry / Back.
- [ ] WCAG 2.2 AA: keyboard nav, ARIA labels, screen-reader support, focus management.

## Implementation Notes
**Integration finding:** the existing `ProtocolTemplate` model carries **metadata only** (name, description, category, phase, version, sectionCount) — it has no `status` and no per-template section/field configuration, and the existing `FieldType` union lacks signature/phone/email/radio/checkbox/multiselect. Per the spec (which enumerates all 14 field types + status + validation + **Mock Data / Mock API**), this feature is built **self-contained** with its own rich `TemplatePreview` model and a **mock-backed service** behind a clean boundary (`getPreview(id)`), ready to swap to a real `/templates/:id/preview` endpoint in production. It reuses the existing design tokens, BEM conventions, signal/OnPush/standalone patterns, and shared components (status-badge, version-indicator, skeleton-loader, empty-state).

Naming: the routed container follows the ARCH hard rule for routed pages — `template-preview.page.ts` / `TemplatePreviewPage` / selector `pgpt-template-preview-page` — rather than the spec's `TemplatePreviewComponent`. The six sub-components keep the `Component` suffix.

State machine (signals): `loading → loaded | error`; `loaded` may still be empty (no sections). RxJS used only for the async fetch; all view state is signals.

## Files Created / Modified
| File | Type | Action |
|---|---|---|
| `features/template-preview/models/template-preview.model.ts` | Model | Created |
| `features/template-preview/data/template-preview.mock.ts` | Mock | Created |
| `features/template-preview/services/template-preview.service.ts` (+ spec) | Service | Created |
| `features/template-preview/pages/template-preview.page.ts/html/scss` (+ spec) | Page | Created |
| `features/template-preview/components/preview-header/*` (+ spec) | Component | Created |
| `features/template-preview/components/preview-section/*` (+ spec) | Component | Created |
| `features/template-preview/components/preview-field-renderer/*` (+ spec) | Component | Created |
| `features/template-preview/components/preview-empty-state/*` (+ spec) | Component | Created |
| `features/template-preview/components/preview-error-state/*` (+ spec) | Component | Created |
| `features/template-preview/components/preview-skeleton/*` (+ spec) | Component | Created |
| `features/templates/templates.routes.ts` | Routing | Modified (add `:id/preview`) |
| `features/templates/pages/template-editor.page.ts/html` | Page | Modified (Preview action) |
| `shared/components/template-card/*` (+ spec) | Component | Modified (Preview action on library card) |
| `features/templates/pages/template-list.page.ts/html` | Page | Modified (library Preview → `:id/preview` route) |

## API Contracts
- **GET** `/api/v1/templates/:id/preview` → `ApiResponse<TemplatePreview>` (mock-backed in dev via `of().pipe(delay)`)

## Known Issues / Bugs
| # | Description | Severity | Status |
|---|---|---|---|
| — | — | — | — |

## Review Log
| Date | Action | Result |
|---|---|---|
| 2026-06-11 | Initial implementation | Build ✓ · Lint ✓ · 237/237 unit tests ✓ (27 new) |
| 2026-06-12 | Added **library** entry point — Preview button on each template-library card (`pgpt-template-card`) opens the read-only preview route; satisfies AC-1 (Preview → full template), AC-2 (sections in sequence), AC-3 (fields by configured type), AC-4 (viewable, not editable) | Build ✓ · Lint ✓ · 247/247 unit tests ✓ (+2 card tests) |
| 2026-06-12 | Preview now renders the **real ICH E6(R3) 15-section structure** (`PROTOCOL_SECTIONS`, shared with the Studio) instead of a hand-written sample. New adapter `data/protocol-template-preview.ts` maps authoring `ProtocolSectionDef`/`FieldDef` → preview model; `standard-template` & `stargardt-template` ids resolve to §1–§15 (subsections → groups, fields by type, repeater → table, §8.1 SoA → custom). | Build ✓ · Lint ✓ · 248/248 unit tests ✓ (+1 ICH section test) |
| 2026-06-12 | **UX polish + sections collapsed by default** (reader expands on demand). Collapsed header shows a subsection/field count summary; gradient number badge + accent rail + tinted open state; subsection groups get a numeral pill + accent bar; colour-coded field-type chips (text/numeric/temporal/choice/structural/media/custom); premium metadata stat cards; ruled rich-text surfaces. | Build ✓ · Lint ✓ · 250/250 unit tests ✓ (+2 section tests) |
