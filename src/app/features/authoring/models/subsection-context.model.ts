import { FieldDef } from './protocol-template.model';

/** Context the AI workspace is grounded in for the active subsection. */
export interface SubsectionContext {
  readonly sectionId: string;
  readonly sectionNumber?: number;
  readonly sectionTitle: string;
  readonly subsectionId: string;
  readonly subsectionNumber?: string;
  readonly subsectionTitle: string;
  readonly fields: readonly FieldDef[];
  /** Current generated/authored text for the subsection (joined field values). */
  readonly currentContent: string;
  // Study + project context
  readonly studyTitle: string;
  readonly indication: string;
  readonly projectName: string;
}

export interface ChatMessage {
  readonly role: 'user' | 'assistant';
  readonly text: string;
}

/** A lightweight picker entry for switching the active subsection. */
export interface SubsectionOption {
  readonly id: string;
  readonly label: string;
}
