// =============================================================================
// protocol-template-preview.ts — adapts the canonical ICH E6(R3) protocol
// structure (the real 15 sections authored in the Studio) into the read-only
// TemplatePreview model. The library "Preview" therefore shows the SAME sections
// an author edits — never a hand-written sample. Swap for the real
// /templates/:id/preview endpoint in production; this is the dev/mock source.
// =============================================================================

import { PROTOCOL_SECTIONS } from '@features/authoring/data/protocol-sections.data';
import {
  FieldDef,
  ProtocolSectionDef,
  SubsectionDef,
  flattenSubsections,
} from '@features/authoring/models/protocol-template.model';
import {
  PreviewField,
  PreviewFieldType,
  PreviewGroup,
  PreviewSection,
  PreviewTemplateMeta,
  TemplatePreview,
} from '../models/template-preview.model';

/** Map an authoring FieldType onto the preview renderer's field type. */
const FIELD_TYPE: Record<FieldDef['type'], PreviewFieldType> = {
  text: 'text',
  textarea: 'textarea',
  rich_text: 'rich_text',
  number: 'number',
  date: 'date',
  select: 'dropdown',
  boolean: 'toggle',
  file_upload: 'file',
  repeater: 'table',
  soa_embed: 'custom',
};

/** Convert one authored field into a read-only preview field. */
function toPreviewField(f: FieldDef, order: number): PreviewField {
  const field: PreviewField = {
    id: f.id,
    type: FIELD_TYPE[f.type],
    label: f.label,
    order,
    required: f.required,
    placeholder: f.placeholder,
    units: f.units,
  };

  if (f.type === 'select' && f.options?.length) {
    return { ...field, options: f.options.map((o) => ({ label: o, value: o })) };
  }

  // A repeater is a repeating set of rows → render as a table whose columns are
  // the row fields' labels (AC-3: field shown per its configured structure).
  if (f.type === 'repeater') {
    const columns = (f.rowFields ?? []).map((rf) => rf.label);
    return columns.length ? { ...field, displaySettings: { columns, rows: 3 } } : field;
  }

  return field;
}

/** A leaf subsection (one that holds fields or an embed) → a preview group. */
function toPreviewGroup(leaf: SubsectionDef, order: number): PreviewGroup {
  const title = [leaf.number, leaf.title].filter(Boolean).join(' ').trim() || undefined;
  const description = leaf.description || undefined;

  // §8.1 Schedule of Activities is an embedded widget, not a flat field list.
  const fields: readonly PreviewField[] =
    leaf.embed === 'soa'
      ? [
          {
            id: `${leaf.id}.soa`,
            type: 'custom',
            label: 'Schedule of Activities (SoA)',
            order: 1,
            customComponent: 'SoA Grid',
            helpText: 'Embedded visit × assessment matrix.',
          },
        ]
      : (leaf.fields ?? []).map((f, i) => toPreviewField(f, i + 1));

  return { id: leaf.id, title, description, order, fields };
}

/** One numbered ICH section → a preview section, its subsections becoming groups. */
function toPreviewSection(section: ProtocolSectionDef, index: number): PreviewSection {
  const seq = section.number ?? index + 1;
  const groups = flattenSubsections(section.subsections).map((leaf, i) => toPreviewGroup(leaf, i + 1));
  return {
    id: section.id,
    number: seq,
    order: seq,
    title: section.title,
    description: section.description,
    layout: 'single',
    groups,
  };
}

/**
 * Build a full read-only preview of the ICH E6(R3) protocol template for the
 * given template metadata. The section content is the canonical 15-section
 * structure shared with the authoring Studio.
 */
export function buildProtocolPreview(meta: PreviewTemplateMeta): TemplatePreview {
  return {
    meta,
    sections: PROTOCOL_SECTIONS.map(toPreviewSection),
  };
}
