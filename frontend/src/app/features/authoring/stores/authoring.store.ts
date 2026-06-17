import { computed } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { Reviewer } from '@shared/types/reviewer.model';
import { PROTOCOL_SECTIONS } from '../data/protocol-sections.data';
import { DataSource } from '../models/data-source.model';
import { FieldValue, FillBadge, ProtocolSectionDef, fillBadge } from '../models/protocol-template.model';

export type SectionStatus = 'draft' | 'in_review' | 'approved';

export interface SectionNavVm {
  readonly id: string;
  readonly number?: number;
  readonly group?: 'front-matter';
  readonly title: string;
  readonly status: SectionStatus;
  readonly locked: boolean;
  readonly badge: FillBadge | null;
}

interface AuthoringState {
  readonly sections: readonly ProtocolSectionDef[];
  readonly activeSectionId: string;
  readonly values: Readonly<Record<string, FieldValue>>;
  /** Data sources the AI grounded each subsection in (keyed by subsection id). */
  readonly sources: Readonly<Record<string, readonly DataSource[]>>;
  readonly statuses: Readonly<Record<string, SectionStatus>>;
  readonly locks: Readonly<Record<string, boolean>>;
  /** Protocol sections are locked until the user creates the structure. */
  readonly structureCreated: boolean;
  /** Set once the author sends the completed protocol to draft (enables export). */
  readonly sentToDraft: boolean;
  /** Subject-matter expert assigned at create time (review routing). */
  readonly reviewSme: Reviewer | null;
  /** Reviewers the protocol is routed to on "Review". */
  readonly reviewers: readonly Reviewer[];
  readonly version: string;
  readonly dirty: boolean;
  readonly saving: boolean;
  readonly lastSavedAt: string | null;
}

const SEED_STATUS: Record<string, SectionStatus> = {};

const SEED_LOCKS: Record<string, boolean> = {};

const initialState: AuthoringState = {
  sections: PROTOCOL_SECTIONS,
  activeSectionId: 's1',
  values: {},
  sources: {},
  statuses: SEED_STATUS,
  locks: SEED_LOCKS,
  // Sections are available immediately — study setup is captured at create time.
  structureCreated: true,
  sentToDraft: false,
  reviewSme: null,
  reviewers: [],
  version: '0.3',
  dirty: false,
  saving: false,
  lastSavedAt: null,
};

/** Protocol Studio authoring state. UI state is signals; the template is static
 * (ARCH.md §6.1.3). Protocol generation is delegated to ProtocolGenerationService. */
export const AuthoringStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withComputed((store) => ({
    activeSection: computed<ProtocolSectionDef | null>(
      () => store.sections().find((s) => s.id === store.activeSectionId()) ?? null,
    ),
    activeStatus: computed<SectionStatus>(
      () => store.statuses()[store.activeSectionId()] ?? 'draft',
    ),
    activeLocked: computed<boolean>(() => store.locks()[store.activeSectionId()] ?? false),
    navItems: computed<readonly SectionNavVm[]>(() =>
      store.sections().map((section) => ({
        id: section.id,
        number: section.number,
        group: section.group,
        title: section.title,
        status: store.statuses()[section.id] ?? 'draft',
        locked: store.locks()[section.id] ?? false,
        badge: fillBadge(section.fillBucket),
      })),
    ),
    progress: computed<number>(() => {
      const list = store.sections();
      if (list.length === 0) {
        return 0;
      }
      const approved = list.filter((s) => store.statuses()[s.id] === 'approved').length;
      return Math.round((approved / list.length) * 100);
    }),
    canGoPrevious: computed<boolean>(
      () => store.sections().findIndex((s) => s.id === store.activeSectionId()) > 0,
    ),
    canGoNext: computed<boolean>(() => {
      const list = store.sections();
      const i = list.findIndex((s) => s.id === store.activeSectionId());
      return i >= 0 && i < list.length - 1;
    }),
  })),
  withMethods((store) => ({
    setActive(id: string): void {
      patchState(store, { activeSectionId: id });
    },
    /** Create the protocol structure — unlocks the numbered sections. */
    createStructure(): void {
      patchState(store, { structureCreated: true });
    },
    /** Send the completed protocol to draft — enables export. */
    sendToDraft(): void {
      patchState(store, { sentToDraft: true, lastSavedAt: new Date().toISOString() });
    },
    /** Assign the SME and reviewers (captured on the create form). */
    setReviewAssignment(sme: Reviewer | null, reviewers: readonly Reviewer[]): void {
      patchState(store, { reviewSme: sme, reviewers });
    },
    goPrevious(): void {
      const list = store.sections();
      const i = list.findIndex((s) => s.id === store.activeSectionId());
      if (i > 0) {
        patchState(store, { activeSectionId: list[i - 1].id });
      }
    },
    goNext(): void {
      const list = store.sections();
      const i = list.findIndex((s) => s.id === store.activeSectionId());
      if (i >= 0 && i < list.length - 1) {
        patchState(store, { activeSectionId: list[i + 1].id });
      }
    },
    setValue(fieldId: string, value: FieldValue): void {
      patchState(store, {
        values: { ...store.values(), [fieldId]: value },
        dirty: true,
      });
    },
    /** Record the data sources the AI grounded a subsection in. */
    setSources(subsectionId: string, sources: readonly DataSource[]): void {
      patchState(store, { sources: { ...store.sources(), [subsectionId]: sources } });
    },
    /**
     * Seed Study Information fields (e.g. from the project record on studio load)
     * — fills blanks only, so it never overwrites create-form input or edits the
     * author has already made. Keeps the export title page populated when a
     * project is reopened in a fresh session.
     */
    seedStudyInfo(seed: Readonly<Record<string, string>>): void {
      const current = store.values();
      const next = { ...current };
      let changed = false;
      for (const [id, value] of Object.entries(seed)) {
        const existing = current[id];
        const hasValue = typeof existing === 'string' && existing.trim().length > 0;
        if (!hasValue && value.trim().length > 0) {
          next[id] = value;
          changed = true;
        }
      }
      if (changed) {
        patchState(store, { values: next });
      }
    },
    /** Clear stored values (and their data sources) for the given ids (section Reset). */
    resetValues(ids: readonly string[]): void {
      const next = { ...store.values() };
      const nextSources = { ...store.sources() };
      for (const id of ids) {
        delete next[id];
        delete nextSources[id];
      }
      patchState(store, { values: next, sources: nextSources, dirty: true });
    },
    save(): void {
      patchState(store, { saving: true });
      patchState(store, { saving: false, dirty: false, lastSavedAt: new Date().toISOString() });
    },
  })),
);
