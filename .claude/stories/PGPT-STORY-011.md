# PGPT-STORY-011 — Frontend Refactor To Match Existing Parallel-Agent Backend

**Priority:** P0 · **Status:** Done · **Verified:** build ✓ · lint ✓ · 178/178 tests ✓

## Goal

Align Protocol Studio's frontend exactly with the **existing** parallel-agent
backend. The backend is fixed — **no backend code was created or modified, and no
new endpoints were invented.** The frontend consumes only the two existing UI
endpoints.

## Backend contract consumed (not modified)

| Endpoint | Request | Response |
| --- | --- | --- |
| `POST /api/v1/generation/ui/auto-generate` | `{ disease_name, phase, section_name, target_area }` | `{ drafted_text, recommendations: { items: [{ value }] } }` |
| `POST /api/v1/generation/ui/regenerate` | `{ disease_name, current_draft, selected_recommendation }` | `{ drafted_text }` |

`apiBaseUrl` is `http://localhost:8001/api/v1`, so the routes resolve exactly.
In dev (`!production`) a MockAI with the **same response shape** keeps the UI
fully exercisable offline; production posts to the real endpoints.

## Connectivity layer (new)

- **`models/generation.model.ts`** — request/response interfaces mirroring the
  backend (snake_case, `drafted_text`, `recommendations.items`).
- **`services/generation.service.ts`** — thin HTTP client for the two endpoints
  (+ dev mock). No invented routes or payloads.
- **`services/recommendation.service.ts`** — maps **Study Information → request
  payloads** (`disease_name ← Indication`, `phase ← Study Phase`,
  `target_area ← Therapeutic Area`, `section_name ← current section`) and calls
  the generation client.
- **`services/ai-chat.service.ts`** — assembles the subsection-scoped chat
  context (Study Information, current section, subsection, draft, selected
  recommendation) and produces replies.
- **`stores/recommendation.store.ts`** (SignalStore) — `items`, single-select
  `selectedIndex`, `generating`/`regenerating`, `generate` / `select` /
  `regenerate`.
- **`stores/protocol-ai.store.ts`** (SignalStore) — subsection-scoped chat,
  always-present (no open/close).

## Workflows

**Generate** (per subsection) → `auto-generate` → `drafted_text` is **inserted**
into that subsection's editor + autosaved, and `recommendations.items` render in
the right panel as a single-select checkbox list.

**Regenerate** (in the workspace, requires a selection) → `regenerate` with the
current editor content + checked recommendation → `drafted_text` **replaces** the
subsection editor.

**Ask AI** scopes the docked chat to the subsection; the chat is grounded in the
assembled context and stays strictly subsection-scoped.

## Layout

```
┌──────────────┬─────────────────────────────┬──────────────────────────────┐
│ Navigation   │  Document Editor            │  AI Recommendations (fixed)  │
│ • Study Info │  • Section / Subsection     │  • single-select checkbox    │
│ • Protocol   │    title                    │    list (recommendations     │
│   Sections   │  • Generate · Ask AI        │    .items)                   │
│ (collapsible)│  • Rich text editor         │  • Regenerate (needs select) │
│              │  (one editor per subsection)│  • AI Chat (docked below)    │
└──────────────┴─────────────────────────────┴──────────────────────────────┘
```

- **Right panel** is fixed (`380px`), always visible — empty state:
  *"Generate a subsection to view recommendations."*
- **Study Information** is an inputs-only form
  (`study-information-form.component`, 35 fields incl. new IND / EudraCT /
  ClinicalTrials.gov / Protocol Version / Protocol Date). Its **Create Protocol
  Structure** button sets up the 15 sections and starts authoring — **no content
  is generated.**

## Removed

- Field-based authoring and nested topic editors (Pathophysiology, Disease
  Staging, Natural History, MOA Linkage, Global Prevalence, Demographics,
  Economic Burden, QoL Impact) — never rendered as editors. **One subsection =
  one editor.**
- The Accept/“Suggested Draft” card flow and the chat open/close swap
  (`recommendation-card.*`, `recommendation.model.ts` deleted) — Generate now
  inserts directly and the chat is permanent.

## Non-negotiables honoured

Backend untouched · no new endpoints · one editor per subsection · Generate uses
auto-generate · recommendations from `recommendations.items` · Regenerate uses
regenerate · recommendation panel fixed right · chat subsection-scoped · no
field-builder UI · no nested topic editors.

## Done criteria

Frontend compiles ✓ · existing APIs connected ✓ · Generate populates the editor ✓
· recommendations populate the right panel ✓ · single-select works ✓ · Regenerate
rewrites subsection content ✓ · AI chat available ✓ · document-based authoring ✓ ·
no backend modifications ✓.
