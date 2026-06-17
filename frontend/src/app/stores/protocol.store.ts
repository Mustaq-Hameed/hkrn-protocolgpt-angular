import { computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { Observable, catchError, delay, map, of, pipe, switchMap, tap } from 'rxjs';
import { environment } from '@env/environment';
import { ApiResponse } from '@core/models/api-response.model';
import { SECTION_FIXTURES } from '@mock';
import { ProtocolSection } from '@shared/types/protocol.model';

interface ProtocolState {
  readonly sections: readonly ProtocolSection[];
  readonly activeSectionId: string | null;
  readonly loading: boolean;
  readonly loaded: boolean;
  readonly error: string | null;
  readonly dirty: boolean;
  readonly saving: boolean;
  readonly lastSavedAt: string | null;
}

const initialState: ProtocolState = {
  sections: [],
  activeSectionId: null,
  loading: false,
  loaded: false,
  error: null,
  dirty: false,
  saving: false,
  lastSavedAt: null,
};

function countWords(html: string): number {
  const text = html
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length === 0 ? 0 : text.split(' ').length;
}

function fetchSections(http: HttpClient, projectId: string): Observable<readonly ProtocolSection[]> {
  if (environment.useMockData) {
    return of(SECTION_FIXTURES).pipe(delay(400));
  }
  // TODO(backend): real endpoint — active when useMockData = false.
  return http
    .get<ApiResponse<ProtocolSection[]>>(`${environment.apiBaseUrl}/projects/${projectId}/sections`)
    .pipe(map((r) => r.data));
}

/**
 * Authoring state for the active protocol (Protocol Studio). Section content is
 * UI state held in signals; persistence uses RxJS (ARCH.md §6.1.3/6.1.4).
 */
export const ProtocolStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed(({ sections, activeSectionId }) => ({
    activeSection: computed(
      () => sections().find((s) => s.id === activeSectionId()) ?? null,
    ),
    progress: computed(() => {
      const list = sections();
      if (list.length === 0) {
        return 0;
      }
      const done = list.filter((s) => s.status === 'approved').length;
      return Math.round((done / list.length) * 100);
    }),
    completeCount: computed(() => sections().filter((s) => s.status === 'approved').length),
  })),
  withMethods((store) => {
    const http = inject(HttpClient);
    return {
      load: rxMethod<string>(
        pipe(
          tap(() => patchState(store, { loading: true, error: null })),
          switchMap((projectId) =>
            fetchSections(http, projectId).pipe(
              map((sections) =>
                patchState(store, {
                  sections,
                  loading: false,
                  loaded: true,
                  activeSectionId: sections[0]?.id ?? null,
                }),
              ),
              catchError(() =>
                of(
                  patchState(store, {
                    loading: false,
                    loaded: true,
                    error: 'Unable to load protocol sections.',
                  }),
                ),
              ),
            ),
          ),
        ),
      ),
      setActive(id: string): void {
        patchState(store, { activeSectionId: id });
      },
      updateActiveContent(content: string): void {
        const id = store.activeSectionId();
        if (!id) {
          return;
        }
        patchState(store, {
          dirty: true,
          sections: store
            .sections()
            .map((s) => (s.id === id ? { ...s, content, wordCount: countWords(content) } : s)),
        });
      },
      save: rxMethod<void>(
        pipe(
          tap(() => patchState(store, { saving: true })),
          switchMap(() =>
            of(null).pipe(
              delay(environment.production ? 0 : 350),
              map(() =>
                patchState(store, {
                  saving: false,
                  dirty: false,
                  lastSavedAt: new Date().toISOString(),
                }),
              ),
            ),
          ),
        ),
      ),
    };
  }),
);
