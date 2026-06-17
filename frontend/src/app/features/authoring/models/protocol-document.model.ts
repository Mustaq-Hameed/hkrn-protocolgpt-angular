// =============================================================================
// protocol-document.model.ts — structured view of the assembled protocol used by
// both the on-screen Protocol Preview and the PDF/Word export, so the two never
// drift apart.
// =============================================================================

/** A label/value row on the document title page (study metadata). */
export interface DocMetaRow {
  readonly label: string;
  readonly value: string;
}

/** A leaf subsection with its authored content. */
export interface DocSubsection {
  readonly id: string;
  /** Dotted number, e.g. "1.1.1". */
  readonly number?: string;
  readonly title: string;
  /** Authored content (plain text). Empty when not yet drafted. */
  readonly content: string;
  readonly drafted: boolean;
}

/** A numbered protocol section. */
export interface DocSection {
  readonly id: string;
  readonly number?: number;
  readonly title: string;
  readonly subsections: readonly DocSubsection[];
}

/** The full assembled protocol document. */
export interface ProtocolDocument {
  readonly title: string;
  readonly version: string;
  readonly metaRows: readonly DocMetaRow[];
  readonly sections: readonly DocSection[];
}
