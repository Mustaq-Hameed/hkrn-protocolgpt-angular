/**
 * Frontend contract for the EXISTING parallel-agent backend (PGPT-STORY-011).
 * The backend is fixed — these interfaces mirror its request/response shapes
 * exactly (snake_case payloads, `drafted_text`, `recommendations.recommendations`).
 *
 *   POST /api/v1/generation/ui/auto-generate  → AutoGenerateResponse
 *   POST /api/v1/generation/ui/regenerate     → RegenerateResponse
 */

/** Body for the drafting + recommendation agents (auto-generate). */
export interface AutoGenerateRequest {
  readonly disease_name: string;
  readonly phase: string;
  readonly section_name: string;
  readonly target_area: string;
}

/** Body for the redraft agent (regenerate) — needs the current draft + choice. */
export interface RegenerateRequest {
  readonly disease_name: string;
  readonly current_draft: string;
  readonly selected_recommendation: string;
}

/** A single recommendation surfaced by the recommendation agent. */
export interface RecommendationItem {
  readonly value: string;
  /** Source metadata (decision-making subsections). */
  readonly recommendation_type?: string;
  readonly frequency?: number;
  readonly protocol_count?: number;
  readonly study_count?: number;
  readonly supporting_protocols?: readonly string[];
}

/** The recommendation agent's output envelope (`recommendations.recommendations`). */
export interface RecommendationGroup {
  readonly section?: string;
  readonly subsection?: string;
  readonly recommendations: readonly RecommendationItem[];
}

/** auto-generate response: drafting agent text + recommendation agent items. */
export interface AutoGenerateResponse {
  readonly drafted_text: string;
  readonly recommendations: RecommendationGroup;
}

/** regenerate response: only a rewritten draft (replaces the editor). */
export interface RegenerateResponse {
  readonly drafted_text: string;
}
