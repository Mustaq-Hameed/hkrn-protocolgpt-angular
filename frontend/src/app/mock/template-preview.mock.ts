// =============================================================================
// template-preview.mock.ts — dev fixtures for the Template Preview feature.
// Exercises every field type, multi-column layouts, nested groups, hidden &
// disabled fields, validation metadata, defaults and help text. Swapped for the
// real /templates/:id/preview endpoint in production.
// =============================================================================

import { PreviewTemplateMeta, TemplatePreview } from '@features/template-preview/models/template-preview.model';
import { buildProtocolPreview } from '@features/template-preview/data/protocol-template-preview';

const FULL_PREVIEW: TemplatePreview = {
  meta: {
    id: 'tpl-onc-001',
    name: 'Oncology Phase II Protocol Template',
    description:
      'Standardised Phase II oncology study template with synopsis, eligibility, and safety reporting scaffolding.',
    type: 'Protocol',
    category: 'Oncology',
    version: '1.3',
    status: 'in_review',
    createdBy: 'A. Reuben',
    createdDate: '2026-03-02T09:00:00.000Z',
    updatedDate: '2026-06-09T14:20:00.000Z',
  },
  sections: [
    {
      id: 'sec-1',
      number: 1,
      order: 1,
      title: 'Study Synopsis',
      description: 'High-level identification and summary of the investigational study.',
      visible: true,
      layout: 'double',
      fields: [
        {
          id: 'f-1-1', key: 'protocolTitle', type: 'text', label: 'Protocol Title', order: 1,
          required: true, displaySettings: { width: 'full' }, placeholder: 'A Phase II Study of…',
          helpText: 'Full scientific title as registered.', validationRules: { maxLength: 300 },
        },
        {
          id: 'f-1-2', key: 'sponsorNumber', type: 'text', label: 'Sponsor Protocol Number', order: 2,
          required: true, defaultValue: 'ONC-2026-002',
          validationRules: { pattern: '^[A-Z]{3}-\\d{4}-\\d{3}$', patternHint: 'Format: ABC-YYYY-NNN' },
        },
        {
          id: 'f-1-3', key: 'phase', type: 'dropdown', label: 'Study Phase', order: 3,
          required: true, defaultValue: 'phase-2',
          options: [
            { label: 'Phase I', value: 'phase-1' },
            { label: 'Phase I/II', value: 'phase-1-2' },
            { label: 'Phase II', value: 'phase-2' },
            { label: 'Phase III', value: 'phase-3' },
          ],
        },
        {
          id: 'f-1-4', key: 'fpi', type: 'date', label: 'Planned First-Patient-In', order: 4,
          helpText: 'Estimated enrolment start.',
        },
        {
          id: 'f-1-5', key: 'background', type: 'rich_text', label: 'Background & Rationale', order: 5,
          displaySettings: { width: 'full' }, helpText: 'Scientific justification for the study.',
        },
        // Hidden field — must NOT appear in the preview (AC-3 visibility).
        { id: 'f-1-hidden', key: 'internalNote', type: 'text', label: 'Internal Review Note', order: 6, visible: false },
      ],
    },
    {
      id: 'sec-2',
      number: 2,
      order: 2,
      title: 'Eligibility & Enrolment',
      description: 'Population parameters and contact configuration for screening.',
      groups: [
        {
          id: 'grp-2-1', title: 'Population Parameters', description: 'Quantitative enrolment targets.',
          order: 1, columns: 2,
          fields: [
            {
              id: 'f-2-1', key: 'targetN', type: 'number', label: 'Target Enrolment', order: 1,
              required: true, units: 'patients', defaultValue: 120, validationRules: { min: 1, max: 5000 },
            },
            {
              id: 'f-2-2', key: 'minAge', type: 'number', label: 'Minimum Age', order: 2,
              units: 'years', defaultValue: 18, validationRules: { min: 0, max: 120 },
            },
            {
              id: 'f-2-3', key: 'randomisation', type: 'radio', label: 'Randomisation', order: 3,
              required: true, defaultValue: 'randomized',
              options: [{ label: 'Randomised', value: 'randomized' }, { label: 'Single-arm', value: 'single-arm' }],
            },
            {
              id: 'f-2-4', key: 'tumours', type: 'multiselect', label: 'Permitted Tumour Types', order: 4,
              defaultValue: ['nsclc', 'melanoma'],
              options: [
                { label: 'NSCLC', value: 'nsclc' }, { label: 'Melanoma', value: 'melanoma' },
                { label: 'Breast', value: 'breast' }, { label: 'Colorectal', value: 'colorectal' },
              ],
            },
            {
              id: 'f-2-5', key: 'confirmations', type: 'checkbox', label: 'Required Confirmations', order: 5,
              displaySettings: { width: 'full' },
              options: [
                { label: 'Measurable disease per RECIST 1.1', value: 'recist' },
                { label: 'ECOG performance status 0–1', value: 'ecog' },
                { label: 'Adequate organ function', value: 'organ' },
              ],
              defaultValue: ['recist', 'ecog'],
            },
          ],
        },
        {
          id: 'grp-2-2', title: 'Site Contact', order: 2, columns: 2,
          fields: [
            {
              id: 'f-2-6', key: 'piEmail', type: 'email', label: 'Coordinating Investigator Email', order: 1,
              required: true, placeholder: 'pi@site.org',
              validationRules: { pattern: 'email', patternHint: 'A valid email address' },
            },
            { id: 'f-2-7', key: 'sitePhone', type: 'phone', label: 'Site Phone', order: 2, placeholder: '+1 (555) 010-0000' },
            { id: 'f-2-8', key: 'siteUrl', type: 'url', label: 'Site Web Page', order: 3, placeholder: 'https://site.org' },
          ],
        },
      ],
    },
    {
      id: 'sec-3',
      number: 3,
      order: 3,
      title: 'Budget, Schedule & Advanced Fields',
      description: 'Financial, temporal, structural and display field types.',
      layout: 'double',
      fields: [
        { id: 'f-3-h', key: 'finHead', type: 'heading', label: 'Financial Parameters', order: 1 },
        {
          id: 'f-3-1', key: 'perPatient', type: 'currency', label: 'Per-Patient Cost', order: 2,
          defaultValue: 4200, displaySettings: { prefix: '$' },
        },
        {
          id: 'f-3-2', key: 'screenFail', type: 'percentage', label: 'Expected Screen-Fail Rate', order: 3,
          defaultValue: 25, displaySettings: { suffix: '%' }, validationRules: { min: 0, max: 100 },
        },
        {
          id: 'f-3-3', key: 'doseMl', type: 'decimal', label: 'Dose Volume', order: 4,
          defaultValue: 2.5, units: 'mL',
        },
        { id: 'f-3-4', key: 'visitTime', type: 'time', label: 'Standard Visit Time', order: 5, defaultValue: '09:00' },
        { id: 'f-3-5', key: 'dbLock', type: 'datetime', label: 'Database Lock', order: 6 },
        { id: 'f-3-lbl', key: 'note', type: 'label', label: 'All monetary values are in USD and exclude overheads.', order: 7 },
        { id: 'f-3-div', key: 'div1', type: 'divider', label: '', order: 8 },
        { id: 'f-3-h2', key: 'docHead', type: 'heading', label: 'Documents & Sign-off', order: 9 },
        {
          id: 'f-3-6', key: 'safetySummary', type: 'textarea', label: 'Safety Reporting Summary', order: 10,
          required: true, displaySettings: { width: 'full' },
          helpText: 'Outline expedited reporting timelines and responsibilities.',
          validationRules: { minLength: 40, maxLength: 2000 },
        },
        {
          id: 'f-3-7', key: 'visitGrid', type: 'table', label: 'Visit Window Table', order: 11,
          displaySettings: { columns: ['Visit', 'Day', 'Window (±d)'], rows: 3 },
        },
        {
          id: 'f-3-8', key: 'eligToggle', type: 'toggle', label: 'Central Eligibility Review', order: 12,
          defaultValue: true,
        },
        {
          id: 'f-3-9', key: 'ib', type: 'file', label: 'Investigator Brochure', order: 13,
          required: true, helpText: 'PDF, up to 25 MB.',
        },
        {
          id: 'f-3-10', key: 'soa', type: 'custom', label: 'Schedule of Activities', order: 14,
          customComponent: 'SoA Grid', helpText: 'Embedded visit × assessment matrix.',
        },
        {
          id: 'f-3-11', key: 'sponsorSig', type: 'signature', label: 'Sponsor Authorised Signature', order: 15,
          required: true, disabled: true, helpText: '21 CFR Part 11 compliant e-signature (locked until approval).',
        },
      ],
    },
    // Hidden section — must NOT appear (AC-2 visibility).
    { id: 'sec-hidden', number: 99, order: 99, title: 'Internal QA', visible: false, fields: [] },
  ],
};

/** A template that has been created but has no sections yet (AC: empty state). */
const EMPTY_PREVIEW: TemplatePreview = {
  meta: {
    id: 'tpl-empty',
    name: 'Untitled Draft Template',
    description: 'A new template with no sections configured yet.',
    type: 'Protocol',
    category: 'Standard',
    version: '0.1',
    status: 'draft',
    createdBy: 'You',
    createdDate: '2026-06-11T09:00:00.000Z',
    updatedDate: '2026-06-11T09:00:00.000Z',
  },
  sections: [],
};

const FIXTURES: Record<string, TemplatePreview> = {
  [FULL_PREVIEW.meta.id]: FULL_PREVIEW,
  [EMPTY_PREVIEW.meta.id]: EMPTY_PREVIEW,
};

// --- Library templates: the real ICH E6(R3) 15-section structure -------------
// These mirror the TEMPLATE_FIXTURES shown in the library; their preview is
// generated from the canonical PROTOCOL_SECTIONS, not a hand-written sample.
const STANDARD_META: PreviewTemplateMeta = {
  id: 'standard-template',
  name: 'ICH E6(R3) Standard Protocol Template',
  description:
    'Complete ICH E6(R3) compliant protocol template covering all standard clinical trial sections and subsections.',
  type: 'Protocol',
  category: 'Standard',
  version: '1.0',
  status: 'approved',
  createdBy: 'Kari Platform',
  createdDate: '2026-06-01T10:00:00.000Z',
  updatedDate: '2026-06-01T10:00:00.000Z',
};

const STARGARDT_META: PreviewTemplateMeta = {
  id: 'stargardt-template',
  name: 'Stargardt Disease Protocol Template',
  description:
    'Disease-specific protocol template preconfigured for Stargardt Disease clinical studies with relevant endpoints, assessments, and regulatory considerations.',
  type: 'Protocol',
  category: 'Rare Disease',
  version: '1.0',
  status: 'approved',
  createdBy: 'Kari Platform',
  createdDate: '2026-06-01T10:00:00.000Z',
  updatedDate: '2026-06-01T10:00:00.000Z',
};

const LIBRARY_META: Record<string, PreviewTemplateMeta> = {
  [STANDARD_META.id]: STANDARD_META,
  [STARGARDT_META.id]: STARGARDT_META,
};

/**
 * Resolve a mock preview by id. The library templates (and any unknown id)
 * resolve to the real ICH E6(R3) 15-section structure shared with the authoring
 * Studio; `tpl-onc-001` is a field-type sample, `tpl-empty` / `tpl-error` drive
 * the empty / error states.
 */
export function mockPreviewFor(id: string): TemplatePreview | null {
  if (id === 'tpl-error') {
    return null;
  }
  if (LIBRARY_META[id]) {
    return buildProtocolPreview(LIBRARY_META[id]);
  }
  return FIXTURES[id] ?? buildProtocolPreview({ ...STANDARD_META, id });
}
