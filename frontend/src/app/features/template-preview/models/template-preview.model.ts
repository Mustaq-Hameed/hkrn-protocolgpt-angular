// =============================================================================
// template-preview.model.ts — read-only Template Preview domain model.
// Self-contained (the live ProtocolTemplate carries metadata only); this is the
// full configuration contract a published template takes, ready to bind to the
// real /templates/:id/preview endpoint.
// =============================================================================

/** Lifecycle state shown in the preview header. Maps onto the shared status-badge. */
export type PreviewTemplateStatus = 'draft' | 'in_review' | 'approved';

/** Every field type the builder can configure. */
export type PreviewFieldType =
  // text-like
  | 'text'
  | 'textarea'
  | 'email'
  | 'phone'
  | 'url'
  | 'rich_text'
  // numeric
  | 'number'
  | 'decimal'
  | 'currency'
  | 'percentage'
  // temporal
  | 'date'
  | 'time'
  | 'datetime'
  // choice
  | 'dropdown'
  | 'radio'
  | 'checkbox'
  | 'multiselect'
  | 'toggle'
  // structural
  | 'table'
  | 'grid'
  // upload / sign
  | 'file'
  | 'signature'
  // display-only (no input)
  | 'heading'
  | 'label'
  | 'divider'
  // escape hatch
  | 'custom';

/** Section column layout (AC-2 single vs multi-column). */
export type SectionLayout = 'single' | 'double';

/** A choice for dropdown / radio / checkbox / multiselect / toggle. */
export interface PreviewFieldOption {
  readonly label: string;
  readonly value: string;
}

/** Validation metadata surfaced (read-only) beneath a field. */
export interface PreviewFieldValidation {
  readonly min?: number;
  readonly max?: number;
  readonly minLength?: number;
  readonly maxLength?: number;
  readonly pattern?: string;
  /** Human-readable hint describing the pattern, shown instead of the raw regex. */
  readonly patternHint?: string;
}

/** Presentation hints (width, adornments, table/grid shape). */
export interface PreviewFieldDisplaySettings {
  /** 'full' spans both columns; 'half' is a single column. */
  readonly width?: 'full' | 'half';
  /** Leading adornment (e.g. currency symbol "$"). */
  readonly prefix?: string;
  /** Trailing adornment (e.g. "%", a unit). */
  readonly suffix?: string;
  /** Column headers for table / grid fields. */
  readonly columns?: readonly string[];
  /** Number of placeholder rows to show for table / grid fields. */
  readonly rows?: number;
}

export type PreviewDefaultValue = string | number | boolean | readonly string[] | null;

/** A single configured field (full data contract). */
export interface PreviewField {
  readonly id: string;
  /** Stable machine key (data-binding name). */
  readonly key?: string;
  readonly type: PreviewFieldType;
  readonly label: string;
  /** Render order within its container (AC-3: respect field order). */
  readonly order: number;
  /** Hidden fields are omitted from the preview (AC-3: respect visibility). Defaults to visible. */
  readonly visible?: boolean;
  /** A disabled field is shown dimmed/non-interactive (it is read-only either way). */
  readonly disabled?: boolean;
  readonly required?: boolean;
  readonly helpText?: string;
  readonly placeholder?: string;
  readonly defaultValue?: PreviewDefaultValue;
  /** Choices for dropdown / radio / checkbox / multiselect / toggle. */
  readonly options?: readonly PreviewFieldOption[];
  readonly validationRules?: PreviewFieldValidation;
  readonly displaySettings?: PreviewFieldDisplaySettings;
  /** Unit suffix for number fields (e.g. "mg", "kg"). */
  readonly units?: string;
  /** Display name of the custom component (type === 'custom'). */
  readonly customComponent?: string;
  /** Column span inside a multi-column container (1 or 2). Defaults to 1. */
  readonly colSpan?: 1 | 2;
}

/** A nested group of fields inside a section (AC-2: nested groups). */
export interface PreviewGroup {
  readonly id: string;
  readonly title?: string;
  readonly description?: string;
  readonly order?: number;
  readonly visible?: boolean;
  /** Column layout for the group's fields. Defaults to 1. */
  readonly columns?: 1 | 2;
  readonly fields: readonly PreviewField[];
}

/** A configured section. */
export interface PreviewSection {
  readonly id: string;
  /** Display sequence number (AC-2: section number). */
  readonly number?: number;
  /** Sort order (AC-2: correct sequence). */
  readonly order: number;
  readonly title: string;
  readonly description?: string;
  readonly visible?: boolean;
  /** Layout for direct fields (single vs multi-column). Defaults to 'single'. */
  readonly layout?: SectionLayout;
  readonly fields?: readonly PreviewField[];
  readonly groups?: readonly PreviewGroup[];
}

/** Template-level metadata for the header (AC-1 + full contract). */
export interface PreviewTemplateMeta {
  readonly id: string;
  readonly name: string;
  readonly description?: string;
  /** Template Type (e.g. "Protocol"). */
  readonly type: string;
  /** Therapeutic / domain category (e.g. "Oncology"). */
  readonly category: string;
  readonly version: string;
  readonly status: PreviewTemplateStatus;
  readonly createdBy?: string;
  /** ISO timestamps. */
  readonly createdDate?: string;
  readonly updatedDate: string;
}

/** The full preview payload (the template + its sections). */
export interface TemplatePreview {
  readonly meta: PreviewTemplateMeta;
  readonly sections: readonly PreviewSection[];
}

/** Page load view-state — RxJS feeds it, signals hold it. */
export type PreviewViewState =
  | { readonly status: 'loading' }
  | { readonly status: 'error'; readonly message: string }
  | { readonly status: 'loaded'; readonly preview: TemplatePreview };

/** Publish workflow state (independent of load state). */
export type PublishState = 'idle' | 'confirming' | 'publishing' | 'published' | 'failed';

/** Display-only field types carry no input chrome (label/help/validation). */
export function isDisplayOnlyField(type: PreviewFieldType): boolean {
  return type === 'heading' || type === 'label' || type === 'divider';
}

/** A field is shown only when `visible` is not explicitly false. */
export function isFieldVisible(field: PreviewField): boolean {
  return field.visible !== false;
}

/** Whether a field spans the full width of a multi-column container. */
export function fieldIsFullWidth(field: PreviewField): boolean {
  if (field.type === 'divider' || field.type === 'heading' || field.type === 'table' || field.type === 'grid') {
    return true;
  }
  return field.displaySettings?.width === 'full' || field.colSpan === 2;
}

/** Visible fields of a section/group in configured order. */
export function orderedVisibleFields(fields: readonly PreviewField[] | undefined): readonly PreviewField[] {
  return (fields ?? []).filter(isFieldVisible).slice().sort((a, b) => a.order - b.order);
}

/** Visible groups of a section in configured order. */
export function orderedVisibleGroups(section: PreviewSection): readonly PreviewGroup[] {
  return (section.groups ?? [])
    .filter((g) => g.visible !== false)
    .slice()
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

/** Visible sections in configured order (AC-2: correct sequence). */
export function orderedVisibleSections(sections: readonly PreviewSection[]): readonly PreviewSection[] {
  return sections.filter((s) => s.visible !== false).slice().sort((a, b) => a.order - b.order);
}

/** Section column count from its layout. */
export function sectionColumns(section: PreviewSection): 1 | 2 {
  return section.layout === 'double' ? 2 : 1;
}

/** True when a section renders no visible fields (AC: "No fields configured"). */
export function sectionIsEmpty(section: PreviewSection): boolean {
  const directCount = orderedVisibleFields(section.fields).length;
  const groupCount = orderedVisibleGroups(section).reduce(
    (sum, g) => sum + orderedVisibleFields(g.fields).length,
    0,
  );
  return directCount + groupCount === 0;
}
