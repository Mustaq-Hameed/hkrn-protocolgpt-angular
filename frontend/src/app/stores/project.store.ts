import { computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { Observable, catchError, delay, map, of, pipe, switchMap, tap } from 'rxjs';
import { environment } from '@env/environment';
import { ApiResponse } from '@core/models/api-response.model';
import { PROJECT_FIXTURES } from '@mock';
import { Project, ProjectStatus, ProtocolPhase } from '@shared/types/protocol.model';

export type ProjectStatusFilter = ProjectStatus | 'all';

/** Inputs a user provides when creating a protocol project. */
export interface NewProjectInput {
  /** Optional — auto-generated when omitted. */
  readonly code?: string;
  readonly title: string;
  readonly indication: string;
  readonly therapeuticArea: string;
  readonly phase: ProtocolPhase;
  readonly sponsor: string;
  /** Template the project was created from (optional). */
  readonly templateId?: string;
}

/** User-created projects persist locally so they survive a reload (dev). */
const CUSTOM_KEY = 'pgpt.projects.custom';

function readCustomProjects(): readonly Project[] {
  try {
    const raw = localStorage.getItem(CUSTOM_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as Project[]) : [];
  } catch {
    return [];
  }
}

function writeCustomProjects(list: readonly Project[]): void {
  try {
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(list));
  } catch {
    /* storage unavailable — keep the in-memory copy only */
  }
}

function buildProject(input: NewProjectInput): Project {
  const now = new Date().toISOString();
  const code = input.code?.trim() || `PGPT-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  return {
    id: `proj-${Date.now().toString(36)}`,
    code,
    title: input.title.trim(),
    indication: input.indication.trim(),
    therapeuticArea: input.therapeuticArea.trim(),
    phase: input.phase,
    sponsor: input.sponsor.trim(),
    status: 'draft',
    progress: 0,
    sectionsComplete: 0,
    sectionsTotal: 15, // ICH 15-section template
    owner: 'You',
    updatedAt: now,
    createdAt: now,
  };
}

interface ProjectState {
  readonly projects: readonly Project[];
  readonly loading: boolean;
  readonly loaded: boolean;
  readonly error: string | null;
  readonly query: string;
  readonly statusFilter: ProjectStatusFilter;
}

const initialState: ProjectState = {
  projects: [],
  loading: false,
  loaded: false,
  error: null,
  query: '',
  statusFilter: 'all',
};

function fetchProjects(http: HttpClient): Observable<readonly Project[]> {
  if (environment.useMockData) {
    return of(PROJECT_FIXTURES).pipe(delay(450));
  }
  // TODO(backend): real endpoint — active when useMockData = false.
  return http
    .get<ApiResponse<Project[]>>(`${environment.apiBaseUrl}/projects`)
    .pipe(map((r) => r.data));
}

/** Workspace project list: loading, search and status filtering (ARCH.md global store). */
export const ProjectStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed(({ projects, query, statusFilter }) => ({
    filtered: computed(() => {
      const q = query().trim().toLowerCase();
      const status = statusFilter();
      return projects().filter((p) => {
        const matchesStatus = status === 'all' || p.status === status;
        const matchesQuery =
          q.length === 0 ||
          p.title.toLowerCase().includes(q) ||
          p.code.toLowerCase().includes(q) ||
          p.indication.toLowerCase().includes(q);
        return matchesStatus && matchesQuery;
      });
    }),
    stats: computed(() => {
      const list = projects();
      const count = (s: ProjectStatus): number => list.filter((p) => p.status === s).length;
      const avg =
        list.length === 0
          ? 0
          : Math.round(list.reduce((sum, p) => sum + p.progress, 0) / list.length);
      return {
        total: list.length,
        inReview: count('in_review'),
        approved: count('approved'),
        draft: count('draft'),
        avgProgress: avg,
      };
    }),
  })),
  withMethods((store) => {
    const http = inject(HttpClient);
    return {
      load: rxMethod<void>(
        pipe(
          tap(() => patchState(store, { loading: true, error: null })),
          switchMap(() =>
            fetchProjects(http).pipe(
              map((projects) =>
                patchState(store, {
                  projects: [...readCustomProjects(), ...projects],
                  loading: false,
                  loaded: true,
                }),
              ),
              catchError(() =>
                of(
                  patchState(store, {
                    loading: false,
                    loaded: true,
                    error: 'Unable to load projects.',
                  }),
                ),
              ),
            ),
          ),
        ),
      ),
      setQuery(query: string): void {
        patchState(store, { query });
      },
      setStatusFilter(statusFilter: ProjectStatusFilter): void {
        patchState(store, { statusFilter });
      },
      /** Create a protocol project (persisted locally, shown at the top of the list). */
      addProject(input: NewProjectInput): Project {
        const project = buildProject(input);
        patchState(store, { projects: [project, ...store.projects()] });
        writeCustomProjects([project, ...readCustomProjects()]);
        return project;
      },
    };
  }),
);
