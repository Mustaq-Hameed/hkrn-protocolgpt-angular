import { Project, ProtocolSection, ProtocolTemplate } from '@shared/types/protocol.model';
import { GeneratedReviewItem } from '@shared/types/ai.model';

/**
 * DEV-ONLY fixtures. Stores fall back to these when `!environment.production`
 * so the UI is fully reviewable without the .NET/FastAPI backends. Production
 * code paths always call the real HTTP endpoints (ARCH.md §8).
 */

export const PROJECT_FIXTURES: readonly Project[] = [
  {
    id: 'p-1',
    code: 'NCT-04821',
    title: 'Adjuvant Olaparib in BRCA-mutated Pancreatic Carcinoma',
    indication: 'Pancreatic ductal adenocarcinoma',
    therapeuticArea: 'Oncology',
    phase: 'Phase III',
    sponsor: 'Karithera Demo Sponsor',
    status: 'in_review',
    progress: 72,
    sectionsComplete: 13,
    sectionsTotal: 18,
    owner: 'Avery Lindgren',
    updatedAt: '2026-06-08T14:20:00Z',
    createdAt: '2026-03-02T09:00:00Z',
  },
  {
    id: 'p-2',
    code: 'NCT-05117',
    title: 'Sacubitril/Valsartan in HFpEF with Renal Impairment',
    indication: 'Heart failure, preserved EF',
    therapeuticArea: 'Cardiology',
    phase: 'Phase II',
    sponsor: 'Karithera Demo Sponsor',
    status: 'draft',
    progress: 34,
    sectionsComplete: 6,
    sectionsTotal: 18,
    owner: 'Mara Vos',
    updatedAt: '2026-06-09T08:05:00Z',
    createdAt: '2026-05-19T11:30:00Z',
  },
  {
    id: 'p-3',
    code: 'NCT-04990',
    title: 'Gene Therapy AAV-GAD for Early Parkinson Disease',
    indication: "Parkinson's disease",
    therapeuticArea: 'Neurology',
    phase: 'Phase I/II',
    sponsor: 'Karithera Demo Sponsor',
    status: 'approved',
    progress: 100,
    sectionsComplete: 18,
    sectionsTotal: 18,
    owner: 'Reza Khan',
    updatedAt: '2026-05-30T16:45:00Z',
    createdAt: '2026-01-14T10:15:00Z',
  },
  {
    id: 'p-4',
    code: 'NCT-05233',
    title: 'mRNA-1647 Cytomegalovirus Vaccine in Seronegative Adults',
    indication: 'CMV prophylaxis',
    therapeuticArea: 'Vaccine',
    phase: 'Phase III',
    sponsor: 'Karithera Demo Sponsor',
    status: 'in_review',
    progress: 58,
    sectionsComplete: 10,
    sectionsTotal: 18,
    owner: 'Avery Lindgren',
    updatedAt: '2026-06-07T12:00:00Z',
    createdAt: '2026-04-09T13:20:00Z',
  },
  {
    id: 'p-5',
    code: 'NCT-05402',
    title: 'Risdiplam in Pre-symptomatic Spinal Muscular Atrophy',
    indication: 'Spinal muscular atrophy',
    therapeuticArea: 'Rare Disease',
    phase: 'Phase II',
    sponsor: 'Karithera Demo Sponsor',
    status: 'draft',
    progress: 12,
    sectionsComplete: 2,
    sectionsTotal: 18,
    owner: 'Mara Vos',
    updatedAt: '2026-06-09T07:10:00Z',
    createdAt: '2026-06-01T09:45:00Z',
  },
];

// The Featured set is exactly two primary ProtocolGPT templates (PGPT-STORY-
// TEMPLATES-001): Standard first, Stargardt Disease second. Both are ICH E6(R3)
// 15-section templates at v1.0.
export const TEMPLATE_FIXTURES: readonly ProtocolTemplate[] = [
  {
    id: 'standard-template',
    name: 'ICH E6(R3) Standard Protocol Template',
    description:
      'Complete ICH E6(R3) compliant protocol template covering all standard clinical trial sections and subsections.',
    category: 'Standard',
    phase: 'Phase III',
    sectionCount: 15,
    version: '1.0',
    featured: true,
    updatedAt: '2026-06-01T10:00:00Z',
  },
  {
    id: 'stargardt-template',
    name: 'Stargardt Disease Protocol Template',
    description:
      'Disease-specific protocol template preconfigured for Stargardt Disease clinical studies with relevant endpoints, assessments, and regulatory considerations.',
    category: 'Rare Disease',
    phase: 'Phase II',
    sectionCount: 15,
    version: '1.0',
    featured: true,
    updatedAt: '2026-06-01T10:00:00Z',
  },
];

const LOREM =
  'This section is drafted in accordance with ICH E6(R3). Content is grounded in the cited corpus and reviewed for regulatory completeness prior to lock.';

export const SECTION_FIXTURES: readonly ProtocolSection[] = [
  { id: 's-1', key: 'synopsis', title: 'Synopsis', status: 'approved', required: true, wordCount: 642, content: `<p>${LOREM}</p>`, lastEditedBy: 'Avery Lindgren', updatedAt: '2026-06-05T10:00:00Z' },
  { id: 's-2', key: 'objectives', title: 'Objectives', status: 'approved', required: true, wordCount: 410, content: `<p>${LOREM}</p>`, lastEditedBy: 'Reza Khan', updatedAt: '2026-06-05T11:00:00Z' },
  { id: 's-3', key: 'study-design', title: 'Study Design', status: 'in_review', required: true, wordCount: 1280, content: `<p>${LOREM}</p>`, lastEditedBy: 'Avery Lindgren', updatedAt: '2026-06-08T09:30:00Z' },
  { id: 's-4', key: 'population', title: 'Population', status: 'locked', required: true, wordCount: 905, content: `<p>${LOREM}</p>`, lastEditedBy: 'Mara Vos', updatedAt: '2026-06-07T15:00:00Z' },
  { id: 's-5', key: 'endpoints', title: 'Endpoints', status: 'draft', required: true, wordCount: 220, content: `<p>${LOREM}</p>`, updatedAt: '2026-06-09T08:00:00Z' },
  { id: 's-6', key: 'statistics', title: 'Statistics', status: 'draft', required: true, wordCount: 0, content: '', updatedAt: '2026-06-09T08:00:00Z' },
  { id: 's-7', key: 'safety', title: 'Safety', status: 'draft', required: true, wordCount: 0, content: '', updatedAt: '2026-06-09T08:00:00Z' },
  { id: 's-8', key: 'ethics', title: 'Ethics', status: 'draft', required: true, wordCount: 0, content: '', updatedAt: '2026-06-09T08:00:00Z' },
];

export const REVIEW_FIXTURES: readonly GeneratedReviewItem[] = [
  {
    id: 'r-1',
    sectionTitle: 'Inclusion / Exclusion Criteria',
    content:
      'Eligible participants are adults ≥18 years with histologically confirmed disease and an ECOG performance status of 0–1. Key exclusions include prior exposure to PARP inhibitors and inadequate organ function.',
    confidence: 0.86,
    citations: [
      { id: 'c-1', index: 1, source: 'ICH E6(R3)', title: 'Good Clinical Practice §4.3', snippet: 'Eligibility criteria should be clearly defined…', confidence: 0.9, page: 24 },
      { id: 'c-2', index: 2, source: 'NCT-04821 SAP', title: 'Statistical Analysis Plan', snippet: 'Population definitions for the primary analysis set…', confidence: 0.82 },
    ],
    decision: 'pending',
    generatedAt: '2026-06-09T08:40:00Z',
  },
  {
    id: 'r-2',
    sectionTitle: 'Primary Endpoint Rationale',
    content:
      'The primary endpoint of progression-free survival is supported by precedent in comparable late-phase oncology trials and aligns with regulatory guidance for the indication.',
    confidence: 0.64,
    citations: [
      { id: 'c-3', index: 1, source: 'FDA Guidance', title: 'Clinical Trial Endpoints for Oncology Drugs', snippet: 'PFS may serve as a primary endpoint when…', confidence: 0.7 },
    ],
    decision: 'pending',
    generatedAt: '2026-06-09T08:42:00Z',
  },
  {
    id: 'r-3',
    sectionTitle: 'Dose Modification Guidelines',
    content:
      'Dose reductions follow a two-step schedule based on graded adverse events, with mandatory holds for Grade ≥3 hematologic toxicity until resolution to Grade ≤1.',
    confidence: 0.41,
    citations: [],
    decision: 'pending',
    generatedAt: '2026-06-09T08:45:00Z',
  },
];
