export interface SoaVisit {
  readonly id: string;
  readonly label: string;
  readonly day: string;
  readonly window?: string;
}

export interface SoaActivity {
  readonly id: string;
  readonly label: string;
  readonly category: string;
  readonly footnoteIds?: readonly string[];
}

export interface SoaFootnote {
  readonly id: string;
  readonly marker: string;
  readonly text: string;
}

/** A resolved cell for one activity row (visit + whether it is scheduled). */
export interface SoaRowCell {
  readonly visit: SoaVisit;
  readonly scheduled: boolean;
}

/** A resolved activity row for rendering. */
export interface SoaRow {
  readonly activity: SoaActivity;
  readonly cells: readonly SoaRowCell[];
}

/** Stable key for an activity×visit cell in the scheduled set. */
export function cellKey(activityId: string, visitId: string): string {
  return `${activityId}|${visitId}`;
}
