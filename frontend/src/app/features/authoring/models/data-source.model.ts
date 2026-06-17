/**
 * Provenance for a generated subsection — which data the AI grounded the draft
 * in. Populated by the generation pipeline (frontend-derived for now; ready to
 * be replaced by an explicit `sources` field from the backend response).
 */
export type DataSourceKind = 'corpus' | 'guideline' | 'protocol';

export interface DataSource {
  readonly label: string;
  readonly kind: DataSourceKind;
}
