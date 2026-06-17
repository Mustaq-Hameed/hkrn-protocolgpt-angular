import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { map, pipe, switchMap, tap } from 'rxjs';
import { RecommendationItem } from '../models/generation.model';
import { RecommendationService } from '../services/recommendation.service';
import { AiContextService } from '../services/ai-context.service';
import { isRecommendationSubsection } from '../data/recommendation-sections.data';
import { AuthoringStore } from './authoring.store';

interface RecommendationState {
  /** Subsection the current recommendations belong to. */
  readonly subsectionId: string | null;
  readonly items: readonly RecommendationItem[];
  /** Single-select index into `items` (null = none selected). */
  readonly selectedIndex: number | null;
  readonly generating: boolean;
  readonly regenerating: boolean;
  /** True when the last-generated subsection is descriptive (Generate-only,
   * no recommendation panel). */
  readonly descriptive: boolean;
}

const initialState: RecommendationState = {
  subsectionId: null,
  items: [],
  selectedIndex: null,
  generating: false,
  regenerating: false,
  descriptive: false,
};

const draftFor = (
  values: Readonly<Record<string, unknown>>,
  id: string,
): string => {
  const v = values[id];
  return typeof v === 'string' ? v : '';
};

/**
 * State for the fixed-right AI Recommendations workspace (PGPT-STORY-011).
 *
 * - `generate` calls the existing auto-generate endpoint, INSERTS `drafted_text`
 *   into the subsection editor, and renders `recommendations.items` here.
 * - `select` is single-select (checkbox list, one at a time).
 * - `regenerate` requires a selection, calls the regenerate endpoint, and
 *   REPLACES the subsection editor with the rewritten draft.
 */
export const RecommendationStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed((store) => {
    const context = inject(AiContextService);
    return {
      subsectionTitle: computed<string>(() => {
        const id = store.subsectionId();
        return (id ? context.locate(id)?.subsection.title : '') ?? '';
      }),
      hasItems: computed<boolean>(() => store.items().length > 0),
      selectedItem: computed<RecommendationItem | null>(() => {
        const i = store.selectedIndex();
        return i === null ? null : (store.items()[i] ?? null);
      }),
      canRegenerate: computed<boolean>(
        () => store.selectedIndex() !== null && !store.generating() && !store.regenerating(),
      ),
    };
  }),
  withMethods((store) => {
    const service = inject(RecommendationService);
    const authoring = inject(AuthoringStore);

    const runGenerate = rxMethod<string>(
      pipe(
        tap((subsectionId) =>
          patchState(store, {
            subsectionId,
            generating: true,
            items: [],
            selectedIndex: null,
            descriptive: !isRecommendationSubsection(subsectionId),
          }),
        ),
        switchMap((subsectionId) =>
          service.generate(subsectionId).pipe(
            map((res) => {
              // Always insert the drafted text into the current subsection editor.
              authoring.setValue(subsectionId, res.drafted_text);
              authoring.save();
              // Recommendation cards only for decision-making subsections;
              // descriptive content is Generate-only (skip the recommendations).
              patchState(store, {
                items: isRecommendationSubsection(subsectionId)
                  ? res.recommendations.recommendations
                  : [],
                generating: false,
              });
            }),
          ),
        ),
      ),
    );

    const runRegenerate = rxMethod<{ subsectionId: string; draft: string; selected: string }>(
      pipe(
        tap(() => patchState(store, { regenerating: true })),
        switchMap(({ subsectionId, draft, selected }) =>
          service.regenerate(draft, selected).pipe(
            map((res) => {
              // Replace the subsection editor with the rewritten draft.
              authoring.setValue(subsectionId, res.drafted_text);
              authoring.save();
              patchState(store, { regenerating: false });
            }),
          ),
        ),
      ),
    );

    return {
      /** Generate from the auto-generate endpoint for a subsection. */
      generate(subsectionId: string): void {
        runGenerate(subsectionId);
      },
      /** Scope the panel to a subsection WITHOUT calling the backend — uses
       *  recommendations already captured (e.g. by the auto-generate pipeline).
       *  Powers click-to-focus: selecting a subsection activates its panel. */
      focus(subsectionId: string, items: readonly RecommendationItem[]): void {
        if (store.generating() || store.regenerating()) {
          return;
        }
        patchState(store, {
          subsectionId,
          items: isRecommendationSubsection(subsectionId) ? items : [],
          selectedIndex: null,
          descriptive: !isRecommendationSubsection(subsectionId),
          generating: false,
        });
      },
      /** Single-select toggle of a recommendation item. */
      select(index: number): void {
        patchState(store, { selectedIndex: store.selectedIndex() === index ? null : index });
      },
      /** Regenerate the editor from the selected recommendation. */
      regenerate(): void {
        const id = store.subsectionId();
        const i = store.selectedIndex();
        if (id === null || i === null) {
          return;
        }
        const selected = store.items()[i];
        if (!selected) {
          return;
        }
        runRegenerate({ subsectionId: id, draft: draftFor(authoring.values(), id), selected: selected.value });
      },
      clear(): void {
        patchState(store, initialState);
      },
    };
  }),
);
