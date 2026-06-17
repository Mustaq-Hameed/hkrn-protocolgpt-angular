// =============================================================================
// generation.mock.ts — dummy responses for the parallel-agent generation API
// (auto-generate / regenerate / generate-soa). Used while running frontend-only
// so the AI authoring flows are demonstrable without the FastAPI backend.
//
// To integrate the real backend: delete this file and remove the
// `environment.useMockData` branch in the matching service (see @mock/README).
// =============================================================================

import {
  AutoGenerateRequest,
  AutoGenerateResponse,
  RegenerateRequest,
  RegenerateResponse,
} from '@features/authoring/models/generation.model';

/** Deterministic mock for the drafting + recommendation agents. */
export function mockAutoGenerate(req: AutoGenerateRequest): AutoGenerateResponse {
  const disease = req.disease_name?.trim() || 'the target indication';
  const section = req.section_name?.trim() || 'this section';
  return {
    drafted_text:
      `This ${section} is drafted for a ${req.phase || 'Phase II'} study in ${disease}. ` +
      'It describes a randomized, double-blind, placebo-controlled, multicenter design with ' +
      '1:1 allocation stratified by baseline severity, written in accordance with ICH E6(R3).',
    recommendations: {
      section,
      subsection: '',
      recommendations: [
        { value: 'Stratify randomization by baseline disease severity to reduce confounding.', recommendation_type: 'design', protocol_count: 14, study_count: 9 },
        { value: 'Specify the estimand (population, variable, intercurrent-event handling, summary measure) per ICH E9(R1).', recommendation_type: 'statistics', protocol_count: 11, study_count: 7 },
        { value: 'Define emergency unblinding criteria and the 24-hour notification pathway.', recommendation_type: 'safety', protocol_count: 8, study_count: 5 },
      ],
    },
  };
}

/** Deterministic mock for the redraft agent. */
export function mockRegenerate(req: RegenerateRequest): RegenerateResponse {
  const choice = req.selected_recommendation?.trim() || 'the selected recommendation';
  return {
    drafted_text:
      `Revised draft incorporating "${choice}". The design is restated to apply this ` +
      'recommendation explicitly while preserving the randomized, double-blind, ' +
      'placebo-controlled structure and ICH E6(R3) alignment.',
  };
}

/** Deterministic mock Schedule of Activities (markdown), grounded-looking sample. */
export function mockSoa(): string {
  return [
    '# Schedule of Activities (illustrative)',
    '',
    '| Assessment | Screening | Baseline | Wk 4 | Wk 12 | EOT |',
    '| --- | :-: | :-: | :-: | :-: | :-: |',
    '| Informed consent | ✓ | | | | |',
    '| Eligibility review | ✓ | | | | |',
    '| Vital signs | ✓ | ✓ | ✓ | ✓ | ✓ |',
    '| BCVA | ✓ | ✓ | ✓ | ✓ | ✓ |',
    '| Adverse events | | ✓ | ✓ | ✓ | ✓ |',
    '| IP administration | | ✓ | ✓ | ✓ | |',
  ].join('\n');
}
