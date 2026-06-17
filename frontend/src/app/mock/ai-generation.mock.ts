// =============================================================================
// ai-generation.mock.ts — canned text + citations that simulate the SSE token
// stream of the FastAPI agent, so Protocol Studio's AI panel is demonstrable
// frontend-only. Swap for the real Fetch/ReadableStream SSE flow on integration.
// =============================================================================

import { AiActionKind, Citation } from '@shared/types/ai.model';

export const CANNED_CITATIONS: readonly Citation[] = [
  { id: 'g-1', index: 1, source: 'ICH E6(R3)', title: 'Good Clinical Practice', snippet: 'Protocol design should ensure participant safety and data integrity…', confidence: 0.92, page: 12 },
  { id: 'g-2', index: 2, source: 'Disease Corpus', title: 'Comparator trial NCT-04477', snippet: 'A randomized, double-blind design was employed to evaluate…', confidence: 0.81 },
];

export function cannedText(kind: AiActionKind): string {
  const base: Record<AiActionKind, string> = {
    generate:
      'This is a randomized, double-blind, placebo-controlled, multicenter study designed to evaluate the efficacy and safety of the investigational product in the target population. Participants will be stratified by baseline disease severity and randomized in a 1:1 ratio to the treatment or placebo arm.',
    rewrite:
      'The study employs a randomized, double-blind, placebo-controlled design across multiple sites to assess both efficacy and safety, with stratified 1:1 randomization by baseline severity.',
    improve:
      'This multicenter, randomized, double-blind, placebo-controlled study rigorously evaluates the investigational product, using severity-stratified 1:1 randomization to minimize allocation bias and strengthen internal validity.',
    summarize:
      'A randomized, double-blind, placebo-controlled multicenter trial with 1:1 severity-stratified allocation evaluating efficacy and safety.',
    critique:
      'The design is methodologically sound; however, consider specifying the stratification factors more granularly and clarifying the estimand to align with ICH E9(R1).',
    expand:
      'Expanding on this section: the rationale is further supported by precedent from comparable trials, and the operational details — visit windows, assessment timing, and analysis conventions — are elaborated to remove ambiguity for sites and reviewers.',
  };
  return base[kind];
}
