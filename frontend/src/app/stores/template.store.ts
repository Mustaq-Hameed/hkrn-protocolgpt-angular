import { computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { Observable, catchError, delay, map, of, pipe, switchMap, tap } from 'rxjs';
import { environment } from '@env/environment';
import { ApiResponse } from '@core/models/api-response.model';
import { TEMPLATE_FIXTURES } from '@mock';
import { ProtocolPhase, ProtocolTemplate, TemplateCategory } from '@shared/types/protocol.model';

export type CategoryFilter = TemplateCategory | 'all';

/** Fields a user supplies when adding their own template. */
export interface NewTemplateInput {
  readonly name: string;
  readonly description: string;
  readonly category: TemplateCategory;
  readonly phase: ProtocolPhase;
  readonly sectionCount: number;
  readonly version: string;
}

/** User-added templates persist locally so they survive a reload (not tokens —
 * exempt from Rule 6.1.5, same precedent as UI prefs). */
const CUSTOM_KEY = 'pgpt.templates.custom';

function readCustomTemplates(): readonly ProtocolTemplate[] {
  try {
    const raw = localStorage.getItem(CUSTOM_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as ProtocolTemplate[]) : [];
  } catch {
    return [];
  }
}

function writeCustomTemplates(list: readonly ProtocolTemplate[]): void {
  try {
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(list));
  } catch {
    /* storage unavailable — keep the in-memory copy only */
  }
}

function buildTemplate(input: NewTemplateInput): ProtocolTemplate {
  const slug = input.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return {
    id: `custom-${slug || 'template'}-${Date.now().toString(36)}`,
    name: input.name.trim(),
    description: input.description.trim(),
    category: input.category,
    phase: input.phase,
    sectionCount: input.sectionCount,
    version: input.version.trim() || '1.0',
    featured: false, // user templates never join the Featured set
    updatedAt: new Date().toISOString(),
  };
}

interface TemplateState {
  readonly templates: readonly ProtocolTemplate[];
  readonly loading: boolean;
  readonly loaded: boolean;
  readonly error: string | null;
  readonly category: CategoryFilter;
}

const initialState: TemplateState = {
  templates: [],
  loading: false,
  loaded: false,
  error: null,
  category: 'all',
};

function fetchTemplates(http: HttpClient): Observable<readonly ProtocolTemplate[]> {
  if (environment.useMockData) {
    return of(TEMPLATE_FIXTURES).pipe(delay(400));
  }
  // TODO(backend): real endpoint — active when useMockData = false.
  return http
    .get<ApiResponse<ProtocolTemplate[]>>(`${environment.apiBaseUrl}/templates`)
    .pipe(map((r) => r.data));
}

/** Template library: featured set + category filtering (EPIC-02). */
export const TemplateStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed(({ templates, category }) => ({
    featured: computed(() => templates().filter((t) => t.featured)),
    filtered: computed(() => {
      const c = category();
      return c === 'all' ? templates() : templates().filter((t) => t.category === c);
    }),
    categories: computed(() => {
      const set = new Set<TemplateCategory>(templates().map((t) => t.category));
      return Array.from(set).sort();
    }),
  })),
  withMethods((store) => {
    const http = inject(HttpClient);
    return {
      load: rxMethod<void>(
        pipe(
          tap(() => patchState(store, { loading: true, error: null })),
          switchMap(() =>
            fetchTemplates(http).pipe(
              map((templates) =>
                patchState(store, {
                  templates: [...templates, ...readCustomTemplates()],
                  loading: false,
                  loaded: true,
                }),
              ),
              catchError(() =>
                of(
                  patchState(store, {
                    loading: false,
                    loaded: true,
                    error: 'Unable to load templates.',
                  }),
                ),
              ),
            ),
          ),
        ),
      ),
      setCategory(category: CategoryFilter): void {
        patchState(store, { category });
      },
      /** Add a user-created template (persisted locally, shown under its category). */
      addTemplate(input: NewTemplateInput): ProtocolTemplate {
        const template = buildTemplate(input);
        patchState(store, { templates: [...store.templates(), template] });
        writeCustomTemplates([...readCustomTemplates(), template]);
        return template;
      },
      /** Delete a user-created template (built-in blueprints are not removable). */
      removeTemplate(id: string): void {
        patchState(store, { templates: store.templates().filter((t) => t.id !== id) });
        writeCustomTemplates(readCustomTemplates().filter((t) => t.id !== id));
      },
    };
  }),
);
