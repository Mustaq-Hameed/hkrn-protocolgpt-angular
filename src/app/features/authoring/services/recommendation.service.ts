import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { AutoGenerateRequest, AutoGenerateResponse, RegenerateResponse } from '../models/generation.model';
import { FieldValue } from '../models/protocol-template.model';
import { AiContextService } from './ai-context.service';
import { GenerationService } from './generation.service';
import { AuthoringStore } from '../stores/authoring.store';

/**
 * Maps Study Information into the backend's generation payloads and calls the
 * existing endpoints via {@link GenerationService} (PGPT-STORY-011). Keeps the
 * Study-Information → request mapping in one place so the store stays UI-only.
 */
@Injectable({ providedIn: 'root' })
export class RecommendationService {
  private readonly generation = inject(GenerationService);
  private readonly authoring = inject(AuthoringStore);
  private readonly context = inject(AiContextService);

  /** Build the auto-generate request for a subsection from Study Information.
   * `section_name` is the SUBSECTION being drafted (e.g. "1.1.1 Disease Overview")
   * so the backend drafts only that subsection, not the whole section. */
  autoGenerateRequest(subsectionId: string): AutoGenerateRequest {
    const found = this.context.locate(subsectionId);
    const subsectionName = found
      ? `${found.subsection.number ?? ''} ${found.subsection.title ?? found.section.title}`.trim()
      : '';
    return {
      disease_name: this.studyValue('si.indication', 'the target indication'),
      phase: this.studyValue('si.studyPhase', 'the planned phase'),
      section_name: subsectionName,
      target_area: this.studyValue('si.therapeuticArea', 'the therapeutic area'),
    };
  }

  /** Drafting + recommendation agents for a subsection. */
  generate(subsectionId: string): Observable<AutoGenerateResponse> {
    return this.generation.autoGenerate(this.autoGenerateRequest(subsectionId));
  }

  /** Redraft agent — rewrites `currentDraft` around the selected recommendation. */
  regenerate(currentDraft: string, selectedRecommendation: string): Observable<RegenerateResponse> {
    return this.generation.regenerate({
      disease_name: this.studyValue('si.indication', 'the target indication'),
      current_draft: currentDraft,
      selected_recommendation: selectedRecommendation,
    });
  }

  private studyValue(id: string, fallback: string): string {
    const value: FieldValue | undefined = this.authoring.values()[id];
    return typeof value === 'string' && value.trim().length > 0 ? value.trim() : fallback;
  }
}
