/** AI generation, citation and confidence models (ARCH.md §3 AI layer + §8.3 SSE). */

export type AiActionKind = 'generate' | 'rewrite' | 'improve' | 'summarize' | 'critique' | 'expand';

/** SSE event types streamed by the FastAPI agent (ARCH.md §8.3). */
export type GenerationEventType =
  | 'status'
  | 'token_chunk'
  | 'citation'
  | 'guardrail_warning'
  | 'final_result';

export type ConfidenceTier = 'high' | 'medium' | 'low';

export interface Citation {
  readonly id: string;
  /** 1-based marker shown inline as [n]. */
  readonly index: number;
  readonly source: string;
  readonly title: string;
  readonly snippet: string;
  readonly url?: string;
  readonly page?: number;
  /** 0–1 relevance/grounding score. */
  readonly confidence: number;
}

export interface GuardrailWarning {
  readonly id: string;
  readonly severity: 'info' | 'warning' | 'critical';
  readonly message: string;
}

/** A completed AI generation result for a section. */
export interface AiSuggestion {
  readonly id: string;
  readonly sectionId: string;
  readonly kind: AiActionKind;
  readonly content: string;
  /** 0–1 overall confidence. */
  readonly confidence: number;
  readonly citations: readonly Citation[];
  readonly warnings: readonly GuardrailWarning[];
  readonly createdAt: string;
}

export type ReviewDecision = 'pending' | 'accepted' | 'rejected';

/** A unit of AI-generated content under human review (EPIC-04 / AI Review page). */
export interface GeneratedReviewItem {
  readonly id: string;
  readonly sectionTitle: string;
  readonly content: string;
  readonly confidence: number;
  readonly citations: readonly Citation[];
  readonly decision: ReviewDecision;
  readonly generatedAt: string;
}

/** Maps a 0–1 score to a confidence tier (thresholds per ARCH.md §3.1). */
export function confidenceTier(score: number): ConfidenceTier {
  if (score >= 0.8) {
    return 'high';
  }
  if (score >= 0.5) {
    return 'medium';
  }
  return 'low';
}
