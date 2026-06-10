# PGPT-STORY-RECOMMENDATION-MAPPING-001 — Section & Subsection Recommendation Strategy

**Status:** Done · **Verified:** build ✓ · lint ✓ · 201/201 tests ✓

## Goal

Recommendation panels appear **only for protocol decision-making subsections**.
Descriptive scientific content supports **Generate** (+ Ask AI) only — no
recommendation cards.

## The mapping

A single allowlist drives everything:
[recommendation-sections.data.ts](../../src/app/features/authoring/data/recommendation-sections.data.ts)
— `RECOMMENDATION_SUBSECTION_IDS` (the ~70 decision-making leaf IDs from the
spec) plus `isRecommendationSubsection(id)` and `sectionHasRecommendations(section)`.

Anything **not** in the set is descriptive (Generate-only): 1.1.x, 1.2.x, 4.3,
4.4, 5.2, 6.1.x, 6.5.x, 8.3.x, 9.1.x/9.2/9.3/9.5, 11.x, 12.x, 14.1, 14.6, 15.x.

## Behaviour

- **Generate (every subsection)** → always calls `/api/v1/generation/ui/auto-generate`
  and inserts `drafted_text` into the subsection editor.
- **Decision-making subsection** → also renders `recommendations.items` as the
  single-select checkbox list (+ Regenerate) in the fixed right panel.
- **Descriptive subsection** → the recommendation agent output is **ignored**
  (`generateOnlySectionsSkipRecommendationAgent`); the panel shows a note:
  *"{subsection} is descriptive content. It's drafted directly in the editor —
  recommendations aren't offered here."* — **no cards** (non-negotiable).
- **Fully descriptive sections** (Ethics §11, Data Handling §12, References §15)
  contain no decision-making subsections, so the **right panel is hidden
  entirely** and the editor goes full width.

Implemented in [recommendation.store.ts](../../src/app/features/authoring/stores/recommendation.store.ts)
(conditional items + `descriptive` flag), the
[recommendation panel](../../src/app/features/authoring/components/recommendation-panel/)
(descriptive state), and [protocol-editor.page.ts](../../src/app/features/authoring/pages/protocol-editor.page.ts)
(`showRecommendations` now requires `sectionHasRecommendations`).

## Non-negotiables honoured

- No recommendation cards for descriptive content ✓
- Cards only for decision-making subsections ✓
- Recommendation panel fixed on the right ✓
- Recommendation content never renders inside the editor (only `drafted_text`
  is inserted) ✓
- Regenerate fetches new options from the selected recommendation ✓

## Notes / deviations

- **Ask AI** and the docked chat are currently **hidden** (per the user's prior
  request); the code is retained and commented for re-enable. When restored,
  Ask AI applies to all subsections per this spec.
- The existing **Generate-inserts + Regenerate** model from PGPT-STORY-011 is
  kept (recommendations are a checkbox list refined by Regenerate), rather than
  re-introducing a separate **Accept** button. The draft is inserted at Generate
  time, satisfying "recommendation content inserted into the subsection editor."
