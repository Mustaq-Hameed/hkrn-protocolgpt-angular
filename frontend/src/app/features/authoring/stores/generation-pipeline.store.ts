import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { Observable, catchError, from, last, mergeMap, of, pipe, switchMap, take, tap, timer } from 'rxjs';
import { AutoGenerateResponse, RecommendationItem } from '../models/generation.model';
import { DataSource } from '../models/data-source.model';
import { isRecommendationSubsection } from '../data/recommendation-sections.data';
import { RecommendationService } from '../services/recommendation.service';
import { AuthoringStore } from './authoring.store';

export type PipelineStatus = 'queued' | 'running' | 'done' | 'error';

/** One subsection being drafted by the auto-generation pipeline. */
export interface PipelineItem {
  readonly id: string;
  readonly title: string;
  readonly sectionNumber: number;
  readonly sectionTitle: string;
  readonly status: PipelineStatus;
}

/** Subsections drafted concurrently (keeps the backend + UI responsive). */
const CONCURRENCY = 3;
/** Words revealed per typewriter tick, and the tick interval (ms). */
const TYPE_WORDS = 4;
const TYPE_INTERVAL = 24;

const prefersReducedMotion = (): boolean =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

interface PipelineState {
  readonly items: readonly PipelineItem[];
  readonly running: boolean;
  /** Recommendations captured per subsection during the run (for click-to-focus). */
  readonly recs: Readonly<Record<string, readonly RecommendationItem[]>>;
}

const initialState: PipelineState = { items: [], running: false, recs: {} };

const setStatus = (
  items: readonly PipelineItem[],
  id: string,
  status: PipelineStatus,
): readonly PipelineItem[] => items.map((i) => (i.id === id ? { ...i, status } : i));

const isFinished = (items: readonly PipelineItem[]): boolean =>
  items.length > 0 && items.every((i) => i.status === 'done' || i.status === 'error');

/**
 * Derive the data sources a draft was grounded in. Frontend-only for now: built
 * from the recommendation agent's supporting protocols, falling back to the
 * default corpus + guideline. Swap for an explicit `sources` field when the
 * backend returns one.
 */
const deriveSources = (res: AutoGenerateResponse): readonly DataSource[] => {
  const protocols = Array.from(
    new Set(res.recommendations.recommendations.flatMap((r) => r.supporting_protocols ?? [])),
  ).slice(0, 3);
  if (protocols.length > 0) {
    return [
      { label: 'Comparable trials', kind: 'corpus' },
      ...protocols.map((p): DataSource => ({ label: p, kind: 'protocol' })),
    ];
  }
  return [
    { label: 'Comparable trials corpus', kind: 'corpus' },
    { label: 'ICH E6(R3)', kind: 'guideline' },
  ];
};

/**
 * Drives the "auto-generate the whole protocol" pipeline: it drafts every
 * subsection concurrently via the backend, streams each draft into the authoring
 * store as it completes (so the document populates live), and tracks per-item
 * status for the progress UI.
 */
export const GenerationPipelineStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed((store) => ({
    total: computed(() => store.items().length),
    completed: computed(() => store.items().filter((i) => i.status === 'done' || i.status === 'error').length),
    doneCount: computed(() => store.items().filter((i) => i.status === 'done').length),
    errorCount: computed(() => store.items().filter((i) => i.status === 'error').length),
    progress: computed(() => {
      const items = store.items();
      if (items.length === 0) {
        return 0;
      }
      const done = items.filter((i) => i.status === 'done' || i.status === 'error').length;
      return Math.round((done / items.length) * 100);
    }),
    current: computed(() => store.items().find((i) => i.status === 'running') ?? null),
    hasItems: computed(() => store.items().length > 0),
  })),
  withMethods((store) => {
    const service = inject(RecommendationService);
    const authoring = inject(AuthoringStore);

    /** Reveal the draft word-by-word (ChatGPT-style) into the authoring store. */
    const typeOut = (id: string, text: string): Observable<unknown> => {
      if (prefersReducedMotion() || text.length === 0) {
        authoring.setValue(id, text);
        return of(null);
      }
      const tokens = text.match(/\S+\s*/g) ?? [text];
      const ticks = Math.ceil(tokens.length / TYPE_WORDS);
      return timer(0, TYPE_INTERVAL).pipe(
        take(ticks),
        tap((i) => {
          const upto = Math.min(tokens.length, (i + 1) * TYPE_WORDS);
          authoring.setValue(id, tokens.slice(0, upto).join(''));
        }),
      );
    };

    const run = rxMethod<readonly PipelineItem[]>(
      pipe(
        tap((items) =>
          patchState(store, {
            items: items.map((i) => ({ ...i, status: 'queued' as const })),
            running: true,
            recs: {},
          }),
        ),
        switchMap((items) =>
          from(items).pipe(
            mergeMap(
              (item) => {
                patchState(store, { items: setStatus(store.items(), item.id, 'running') });
                return service.generate(item.id).pipe(
                  // Stream the draft in word-by-word, then mark the item done.
                  switchMap((res) =>
                    typeOut(item.id, res.drafted_text).pipe(
                      last(),
                      tap(() => {
                        authoring.save();
                        authoring.setSources(item.id, deriveSources(res));
                        patchState(store, {
                          items: setStatus(store.items(), item.id, 'done'),
                          recs: {
                            ...store.recs(),
                            [item.id]: isRecommendationSubsection(item.id)
                              ? res.recommendations.recommendations
                              : [],
                          },
                        });
                        if (isFinished(store.items())) {
                          patchState(store, { running: false });
                        }
                      }),
                    ),
                  ),
                  catchError(() => {
                    patchState(store, { items: setStatus(store.items(), item.id, 'error') });
                    if (isFinished(store.items())) {
                      patchState(store, { running: false });
                    }
                    return of(null);
                  }),
                );
              },
              CONCURRENCY,
            ),
          ),
        ),
      ),
    );

    return {
      /** Start (or restart) the pipeline for the given subsections. */
      start(items: readonly PipelineItem[]): void {
        if (items.length > 0) {
          run(items);
        }
      },
      /** Recommendations captured for a subsection during the run (may be empty). */
      recommendationsFor(id: string): readonly RecommendationItem[] {
        return store.recs()[id] ?? [];
      },
      /** Clear the pipeline (only when idle). */
      dismiss(): void {
        if (!store.running()) {
          patchState(store, initialState);
        }
      },
    };
  }),
);
