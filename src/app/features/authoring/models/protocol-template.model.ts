/**
 * Typed model for the ICH E6(R3) protocol template (PGPT-STORY-003).
 * The whole editor is driven from data shaped by these interfaces — no section
 * titles are hardcoded in templates (ARCH.md §6 / story rule).
 */

export type FieldType =
  | 'text'
  | 'textarea'
  | 'rich_text'
  | 'number'
  | 'date'
  | 'select'
  | 'boolean'
  | 'file_upload'
  | 'repeater'
  | 'soa_embed';

/** How a section/field is expected to be populated (drives the nav badge). */
export type FillBucket =
  | 'User Mandatory'
  | 'Agent Suggest'
  | 'Agent Auto-fill'
  | 'Exemplar Pick'
  | 'Skeleton Only';

export type RepeaterStyle = 'rows' | 'numbered' | 'references';

export interface FieldDef {
  readonly id: string;
  readonly label: string;
  readonly type: FieldType;
  /** Required input (blocks "Create Protocol Structure" until filled). */
  readonly required?: boolean;
  /** Options for `select`. */
  readonly options?: readonly string[];
  /** Units suffix for `number`. */
  readonly units?: string;
  readonly placeholder?: string;
  /** Columns of each row for `repeater`. */
  readonly rowFields?: readonly FieldDef[];
  readonly repeaterStyle?: RepeaterStyle;
}

export interface SubsectionDef {
  readonly id: string;
  /** e.g. "1.1.1", "4.1" — omitted for an untitled field group (e.g. Title Page). */
  readonly number?: string;
  readonly title?: string;
  readonly description?: string;
  readonly fields?: readonly FieldDef[];
  /** Nested subsections (rendered one heading level deeper). */
  readonly children?: readonly SubsectionDef[];
  /** ICH compliance note → renders an amber, dismissible guardrail callout. */
  readonly complianceNote?: string;
  /** Embedded widget marker (e.g. the SoA grid at §8.1). */
  readonly embed?: 'soa';
}

export interface ProtocolSectionDef {
  readonly id: string;
  /** 1–15 for numbered sections; omitted for Front Matter items. */
  readonly number?: number;
  readonly group?: 'front-matter';
  readonly title: string;
  readonly description?: string;
  readonly fillBucket?: FillBucket;
  /** Read-only placeholder (e.g. List of Abbreviations, Protocol Synopsis). */
  readonly readOnlyPlaceholder?: boolean;
  readonly subsections: readonly SubsectionDef[];
}

/** A repeater row is a flat map of rowField id → string value. */
export type RepeaterRow = Record<string, string>;

/** Any field's stored value. */
export type FieldValue = string | number | boolean | RepeaterRow[] | null;

export interface FillBadge {
  readonly label: string;
  /** BEM modifier → `.pgpt-fill-badge--{modifier}` (see protocol-tokens.scss). */
  readonly modifier: string;
}

/** Maps a fill bucket to its nav badge (null = no badge). */
export const FILL_BADGE: Record<FillBucket, FillBadge | null> = {
  'User Mandatory': null,
  'Agent Suggest': { label: 'AI Suggest', modifier: 'suggest' },
  'Agent Auto-fill': { label: 'Auto-fill', modifier: 'autofill' },
  'Exemplar Pick': { label: 'Exemplar', modifier: 'exemplar' },
  'Skeleton Only': { label: 'Skeleton', modifier: 'skeleton' },
};

export function fillBadge(bucket: FillBucket | undefined): FillBadge | null {
  return bucket ? FILL_BADGE[bucket] : null;
}

/** Flatten a subsection tree into leaf subsections that actually hold fields. */
export function flattenSubsections(
  subsections: readonly SubsectionDef[],
): readonly SubsectionDef[] {
  const out: SubsectionDef[] = [];
  for (const s of subsections) {
    if (s.children?.length) {
      out.push(...flattenSubsections(s.children));
    } else {
      out.push(s);
    }
  }
  return out;
}

/** Count the input fields under a section (excludes pure parent labels). */
export function countFields(section: ProtocolSectionDef): number {
  return flattenSubsections(section.subsections).reduce(
    (sum, s) => sum + (s.fields?.length ?? 0),
    0,
  );
}
