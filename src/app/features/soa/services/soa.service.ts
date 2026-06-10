import { Injectable, computed, signal } from '@angular/core';
import { SoaActivity, SoaFootnote, SoaVisit, cellKey } from '../soa.model';

/**
 * Schedule of Activities state (EPIC-08). Grid selection is UI state held in
 * signals; production hydrates from / persists to the backend SoA endpoints.
 */
@Injectable({ providedIn: 'root' })
export class SoaService {
  private readonly _visits = signal<readonly SoaVisit[]>([]);
  private readonly _activities = signal<readonly SoaActivity[]>([]);
  private readonly _footnotes = signal<readonly SoaFootnote[]>([]);
  private readonly _scheduled = signal<ReadonlySet<string>>(new Set());
  private readonly _loaded = signal(false);

  readonly visits = this._visits.asReadonly();
  readonly activities = this._activities.asReadonly();
  readonly footnotes = this._footnotes.asReadonly();
  readonly loaded = this._loaded.asReadonly();

  /** Activities scheduled per visit — drives the visit-burden summary. */
  readonly burden = computed(() => {
    const scheduled = this._scheduled();
    return this._visits().map((visit) => ({
      visit,
      count: this._activities().filter((a) => scheduled.has(cellKey(a.id, visit.id))).length,
    }));
  });

  readonly totalAssessments = computed(() => this._scheduled().size);

  isScheduled(activityId: string, visitId: string): boolean {
    return this._scheduled().has(cellKey(activityId, visitId));
  }

  toggle(activityId: string, visitId: string): void {
    const next = new Set(this._scheduled());
    const key = cellKey(activityId, visitId);
    if (next.has(key)) {
      next.delete(key);
    } else {
      next.add(key);
    }
    this._scheduled.set(next);
  }

  load(): void {
    this._visits.set(VISITS);
    this._activities.set(ACTIVITIES);
    this._footnotes.set(FOOTNOTES);
    this._scheduled.set(new Set(SEED_SCHEDULED));
    this._loaded.set(true);
  }
}

// Emixustat / Stargardt Disease Phase 3 schedule (ophthalmology). A structured,
// editable starter grid for this protocol — visits, assessments and footnotes
// reflect a macular-atrophy efficacy study (FAF primary endpoint, dark-adaptation
// monitoring for emixustat). Production hydrates/persists via the backend.
const VISITS: readonly SoaVisit[] = [
  { id: 'v0', label: 'Screening', day: 'D-28', window: '±14d' },
  { id: 'v1', label: 'Baseline', day: 'D1' },
  { id: 'v2', label: 'Month 3', day: 'D90', window: '±7d' },
  { id: 'v3', label: 'Month 6', day: 'D180', window: '±7d' },
  { id: 'v4', label: 'Month 12', day: 'D360', window: '±14d' },
  { id: 'v5', label: 'Month 18', day: 'D540', window: '±14d' },
  { id: 'v6', label: 'Month 24 (EOT)', day: 'D720', window: '±14d' },
  { id: 'v7', label: 'Follow-up', day: 'D750', window: '±7d' },
];

const ACTIVITIES: readonly SoaActivity[] = [
  { id: 'a1', label: 'Informed consent', category: 'Administrative' },
  { id: 'a2', label: 'ABCA4 genotype confirmation', category: 'Administrative', footnoteIds: ['f1'] },
  { id: 'a3', label: 'Medical & ophthalmic history', category: 'Administrative' },
  { id: 'a4', label: 'Concomitant medications', category: 'Administrative' },
  { id: 'a5', label: 'Best-Corrected Visual Acuity (ETDRS)', category: 'Ophthalmic Efficacy' },
  { id: 'a6', label: 'Fundus Autofluorescence (FAF)', category: 'Ophthalmic Efficacy', footnoteIds: ['f2'] },
  { id: 'a7', label: 'Spectral-Domain OCT', category: 'Ophthalmic Efficacy' },
  { id: 'a8', label: 'Microperimetry', category: 'Ophthalmic Efficacy' },
  { id: 'a9', label: 'Color fundus photography', category: 'Ophthalmic Efficacy' },
  { id: 'a10', label: 'Slit-lamp biomicroscopy', category: 'Ophthalmic Safety' },
  { id: 'a11', label: 'Intraocular pressure', category: 'Ophthalmic Safety' },
  { id: 'a12', label: 'Dilated fundoscopy', category: 'Ophthalmic Safety' },
  { id: 'a13', label: 'Electroretinography (ERG)', category: 'Ophthalmic Safety' },
  { id: 'a14', label: 'Dark adaptometry', category: 'Ophthalmic Safety', footnoteIds: ['f3'] },
  { id: 'a15', label: 'Color vision testing', category: 'Ophthalmic Safety' },
  { id: 'a16', label: 'Vital signs', category: 'Systemic Safety' },
  { id: 'a17', label: '12-lead ECG', category: 'Systemic Safety' },
  { id: 'a18', label: 'Adverse events', category: 'Systemic Safety' },
  { id: 'a19', label: 'Hematology & chemistry', category: 'Laboratory' },
  { id: 'a20', label: 'Pregnancy test (WOCBP)', category: 'Laboratory', footnoteIds: ['f4'] },
  { id: 'a21', label: 'Study drug dispensing (emixustat)', category: 'Treatment', footnoteIds: ['f5'] },
  { id: 'a22', label: 'PK blood sampling', category: 'Pharmacokinetics', footnoteIds: ['f6'] },
];

const FOOTNOTES: readonly SoaFootnote[] = [
  { id: 'f1', marker: 'a', text: 'Disease-causing biallelic ABCA4 variants confirmed by central genetic testing at or before screening.' },
  { id: 'f2', marker: 'b', text: 'Primary endpoint: rate of growth of the total area of macular atrophy measured on fundus autofluorescence.' },
  { id: 'f3', marker: 'c', text: 'Emixustat delays dark adaptation; this expected pharmacodynamic effect is monitored throughout treatment.' },
  { id: 'f4', marker: 'd', text: 'Serum pregnancy test at screening and urine tests thereafter for women of childbearing potential.' },
  { id: 'f5', marker: 'e', text: 'Emixustat hydrochloride administered orally once daily at bedtime.' },
  { id: 'f6', marker: 'f', text: 'Sparse pharmacokinetic samples collected pre-dose and at selected on-treatment visits.' },
];

const SEED_SCHEDULED: readonly string[] = [
  'a1|v0', 'a2|v0', 'a3|v0',
  'a4|v0', 'a4|v1', 'a4|v2', 'a4|v3', 'a4|v4', 'a4|v5', 'a4|v6', 'a4|v7',
  'a5|v0', 'a5|v1', 'a5|v2', 'a5|v3', 'a5|v4', 'a5|v5', 'a5|v6', 'a5|v7',
  'a6|v0', 'a6|v1', 'a6|v3', 'a6|v4', 'a6|v5', 'a6|v6',
  'a7|v0', 'a7|v1', 'a7|v3', 'a7|v4', 'a7|v5', 'a7|v6',
  'a8|v0', 'a8|v1', 'a8|v4', 'a8|v6',
  'a9|v0', 'a9|v1', 'a9|v4', 'a9|v6',
  'a10|v0', 'a10|v1', 'a10|v2', 'a10|v3', 'a10|v4', 'a10|v5', 'a10|v6', 'a10|v7',
  'a11|v0', 'a11|v1', 'a11|v2', 'a11|v3', 'a11|v4', 'a11|v5', 'a11|v6', 'a11|v7',
  'a12|v0', 'a12|v1', 'a12|v3', 'a12|v4', 'a12|v5', 'a12|v6',
  'a13|v0', 'a13|v4', 'a13|v6',
  'a14|v0', 'a14|v1', 'a14|v2', 'a14|v3', 'a14|v4', 'a14|v5', 'a14|v6',
  'a15|v0', 'a15|v1', 'a15|v4', 'a15|v6',
  'a16|v0', 'a16|v1', 'a16|v2', 'a16|v3', 'a16|v4', 'a16|v5', 'a16|v6', 'a16|v7',
  'a17|v0', 'a17|v1', 'a17|v4', 'a17|v6', 'a17|v7',
  'a18|v0', 'a18|v1', 'a18|v2', 'a18|v3', 'a18|v4', 'a18|v5', 'a18|v6', 'a18|v7',
  'a19|v0', 'a19|v1', 'a19|v3', 'a19|v4', 'a19|v5', 'a19|v6',
  'a20|v0', 'a20|v1', 'a20|v3', 'a20|v4', 'a20|v5', 'a20|v6',
  'a21|v1', 'a21|v2', 'a21|v3', 'a21|v4', 'a21|v5',
  'a22|v1', 'a22|v3', 'a22|v4',
];
