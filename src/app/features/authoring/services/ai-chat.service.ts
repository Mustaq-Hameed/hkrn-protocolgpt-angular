import { Injectable, inject } from '@angular/core';
import { AiContextService } from './ai-context.service';
import { AuthoringStore } from '../stores/authoring.store';
import { RecommendationStore } from '../stores/recommendation.store';

/** Subsection-scoped grounding context for the AI chat (PGPT-STORY-011). */
export interface ChatContext {
  readonly sectionTitle: string;
  readonly subsectionTitle: string;
  readonly currentDraft: string;
  readonly selectedRecommendation: string | null;
  /** Flattened Study Information summary the assistant is grounded in. */
  readonly studyInformation: string;
}

/**
 * Builds the AI chat context from Study Information + the current section,
 * subsection, draft and selected recommendation, and produces assistant
 * replies. Chat is strictly scoped to the current subsection.
 *
 * Replies are MockAI in the foundation build; production swaps an LLM/chat
 * endpoint behind the same method without touching callers.
 */
@Injectable({ providedIn: 'root' })
export class AiChatService {
  private readonly context = inject(AiContextService);
  private readonly authoring = inject(AuthoringStore);
  private readonly recommendations = inject(RecommendationStore);

  contextFor(subsectionId: string): ChatContext | null {
    const ctx = this.context.contextFor(subsectionId);
    if (!ctx) {
      return null;
    }
    const reco =
      this.recommendations.subsectionId() === subsectionId
        ? (this.recommendations.selectedItem()?.value ?? null)
        : null;
    return {
      sectionTitle: ctx.subsectionNumber ? `${ctx.subsectionNumber} · ${ctx.sectionTitle}` : ctx.sectionTitle,
      subsectionTitle: ctx.subsectionTitle,
      currentDraft: ctx.currentContent,
      selectedRecommendation: reco,
      studyInformation: this.studySummary(),
    };
  }

  /** Produce a scoped assistant reply for a subsection message. */
  reply(subsectionId: string, message: string): string {
    const ctx = this.contextFor(subsectionId);
    const title = ctx?.subsectionTitle ?? 'this subsection';
    const reco = ctx?.selectedRecommendation
      ? ` I am keeping the selected recommendation “${ctx.selectedRecommendation}” in mind.`
      : '';
    return `Scoped to ${title} only — “${message}”.${reco} I keep every change inside this subsection.`;
  }

  private studySummary(): string {
    const values = this.authoring.values();
    const get = (id: string): string => {
      const v = values[id];
      return typeof v === 'string' ? v.trim() : '';
    };
    return [get('si.protocolTitle'), get('si.indication'), get('si.studyPhase')]
      .filter((s) => s.length > 0)
      .join(' · ');
  }
}
