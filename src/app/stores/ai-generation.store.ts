import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { concatMap, delay, from, last, of, pipe, switchMap, tap } from 'rxjs';
import { environment } from '@env/environment';
import { REVIEW_FIXTURES } from '@core/dev/fixtures';
import {
  AiActionKind,
  Citation,
  GeneratedReviewItem,
  GuardrailWarning,
  ReviewDecision,
} from '@shared/types/ai.model';

interface AiGenerationState {
  // Live generation (Protocol Studio AI panel)
  readonly streaming: boolean;
  readonly streamText: string;
  readonly citations: readonly Citation[];
  readonly warnings: readonly GuardrailWarning[];
  readonly confidence: number | null;
  readonly activeKind: AiActionKind | null;
  // AI Review queue
  readonly reviewItems: readonly GeneratedReviewItem[];
  readonly reviewLoading: boolean;
}

const initialState: AiGenerationState = {
  streaming: false,
  streamText: '',
  citations: [],
  warnings: [],
  confidence: null,
  activeKind: null,
  reviewItems: [],
  reviewLoading: false,
};

const CANNED_CITATIONS: readonly Citation[] = [
  { id: 'g-1', index: 1, source: 'ICH E6(R3)', title: 'Good Clinical Practice', snippet: 'Protocol design should ensure participant safety and data integrity…', confidence: 0.92, page: 12 },
  { id: 'g-2', index: 2, source: 'Disease Corpus', title: 'Comparator trial NCT-04477', snippet: 'A randomized, double-blind design was employed to evaluate…', confidence: 0.81 },
];

function cannedText(kind: AiActionKind): string {
  const base: Record<AiActionKind, string> = {
    generate:
      'This is a randomized, double-blind, placebo-controlled, multicenter study designed to evaluate the efficacy and safety of the investigational product in the target population. Participants will be stratified by baseline disease severity and randomized in a 1:1 ratio to the treatment or placebo arm.',
    rewrite:
      'The study employs a randomized, double-blind, placebo-controlled design across multiple sites to assess both efficacy and safety, with stratified 1:1 randomization by baseline severity.',
    improve:
      'This multicenter, randomized, double-blind, placebo-controlled study rigorously evaluates the investigational product, using severity-stratified 1:1 randomization to minimize allocation bias and strengthen internal validity.',
    summarize:
      'A randomized, double-blind, placebo-controlled multicenter trial with 1:1 severity-stratified allocation evaluating efficacy and safety.',
    critique:
      'The design is methodologically sound; however, consider specifying the stratification factors more granularly and clarifying the estimand to align with ICH E9(R1).',
    expand:
      'Expanding on this section: the rationale is further supported by precedent from comparable trials, and the operational details — visit windows, assessment timing, and analysis conventions — are elaborated to remove ambiguity for sites and reviewers.',
  };
  return base[kind];
}

/**
 * AI generation + review state.
 *
 * The streaming methods below simulate the SSE token stream so Protocol Studio
 * is demonstrable without the FastAPI agent. In production `startGeneration`
 * is backed by the Fetch/ReadableStream SSE flow (ARCH.md §8.3) via
 * AiGenerationService — same store shape, real events.
 */
export const AiGenerationStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withMethods((store) => {
    inject(HttpClient); // reserved for the production SSE/HTTP path
    return {
      startGeneration: rxMethod<AiActionKind>(
        pipe(
          tap((kind) =>
            patchState(store, {
              streaming: true,
              streamText: '',
              citations: [],
              warnings: [],
              confidence: null,
              activeKind: kind,
            }),
          ),
          switchMap((kind) =>
            from(cannedText(kind).split(' ')).pipe(
              concatMap((word) => of(word).pipe(delay(environment.production ? 0 : 24))),
              tap((word) =>
                patchState(store, {
                  streamText: store.streamText() ? `${store.streamText()} ${word}` : word,
                }),
              ),
              last(),
              tap(() =>
                patchState(store, {
                  streaming: false,
                  confidence: 0.83,
                  citations: CANNED_CITATIONS,
                }),
              ),
            ),
          ),
        ),
      ),
      clearGeneration(): void {
        patchState(store, {
          streaming: false,
          streamText: '',
          citations: [],
          warnings: [],
          confidence: null,
          activeKind: null,
        });
      },
      loadReview: rxMethod<void>(
        pipe(
          tap(() => patchState(store, { reviewLoading: true })),
          switchMap(() =>
            of(REVIEW_FIXTURES).pipe(
              delay(environment.production ? 0 : 400),
              tap((reviewItems) => patchState(store, { reviewItems, reviewLoading: false })),
            ),
          ),
        ),
      ),
      decideReview(id: string, decision: ReviewDecision): void {
        patchState(store, {
          reviewItems: store.reviewItems().map((r) => (r.id === id ? { ...r, decision } : r)),
        });
      },
    };
  }),
);
