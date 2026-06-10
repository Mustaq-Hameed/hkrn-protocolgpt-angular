/** Domain models shared across authoring, projects and AI features. */

export type ProtocolPhase = 'Phase I' | 'Phase I/II' | 'Phase II' | 'Phase III' | 'Phase IV';

/** Project / protocol lifecycle status (drives status colors in ARCH.md §3.1). */
export type ProjectStatus = 'draft' | 'in_review' | 'approved' | 'revoked';

/** Per-section status, including AI generation and Part 11 lock states. */
export type SectionStatus = 'draft' | 'in_review' | 'approved' | 'locked' | 'generating';

export interface Project {
  readonly id: string;
  readonly code: string;
  readonly title: string;
  readonly indication: string;
  readonly therapeuticArea: string;
  readonly phase: ProtocolPhase;
  readonly sponsor: string;
  readonly status: ProjectStatus;
  /** 0–100 authoring completion. */
  readonly progress: number;
  readonly sectionsComplete: number;
  readonly sectionsTotal: number;
  readonly owner: string;
  readonly updatedAt: string;
  readonly createdAt: string;
}

export interface ProtocolSection {
  readonly id: string;
  readonly key: string;
  readonly title: string;
  readonly status: SectionStatus;
  readonly required: boolean;
  readonly wordCount: number;
  readonly content: string;
  readonly lastEditedBy?: string;
  readonly updatedAt: string;
}

export type TemplateCategory =
  | 'Standard'
  | 'Oncology'
  | 'Cardiology'
  | 'Neurology'
  | 'Rare Disease'
  | 'Vaccine'
  | 'General';

export interface ProtocolTemplate {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly category: TemplateCategory;
  readonly phase: ProtocolPhase;
  readonly sectionCount: number;
  readonly version: string;
  readonly featured: boolean;
  readonly updatedAt: string;
}
