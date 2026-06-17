import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { concatMap, delay, from, last, of, pipe, switchMap, tap } from 'rxjs';
import { environment } from '@env/environment';
import { REVIEW_FIXTURES, CANNED_CITATIONS, cannedText } from '@mock';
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
