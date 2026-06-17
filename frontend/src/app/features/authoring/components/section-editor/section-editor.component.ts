import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { SoaGridComponent } from '@features/soa/components/soa-grid/soa-grid.component';
import { RichTextEditorComponent } from './rich-text-editor/rich-text-editor.component';
import { flattenSubsections } from '../../models/protocol-template.model';
import { DataSource } from '../../models/data-source.model';
import { SoaGenerationService } from '../../services/soa-generation.service';
import { soaMarkdownToHtml } from '../../services/soa-markdown.util';
import { AuthoringStore } from '../../stores/authoring.store';
import { ProtocolAiStore } from '../../stores/protocol-ai.store';
import { RecommendationStore } from '../../stores/recommendation.store';
import { GenerationPipelineStore } from '../../stores/generation-pipeline.store';

/**
 * Document-first section editor (PGPT-STORY-011). One rich-text editor per
 * subsection. Generate calls the backend auto-generate endpoint (inserting the
 * drafted text and rendering recommendations in the right panel).
 */
@Component({
  selector: 'pgpt-section-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgTemplateOutlet, SoaGridComponent, RichTextEditorComponent],
  templateUrl: './section-editor.component.html',
  styleUrl: './section-editor.component.scss',
})
export class SectionEditorComponent {
  private readonly authoring = inject(AuthoringStore);
  private readonly ai = inject(ProtocolAiStore);
  private readonly recommendations = inject(RecommendationStore);
  private readonly pipeline = inject(GenerationPipelineStore);
  private readonly soaGen = inject(SoaGenerationService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly soaGenerating = this.soaGen.generating;
  protected readonly soaSuggestion = this.soaGen.soa;
  /** SoA suggestion rendered from Markdown to safe HTML (table, headings, lists). */
  protected readonly soaSuggestionHtml = computed(() => soaMarkdownToHtml(this.soaSuggestion()));

  protected readonly section = this.authoring.activeSection;
  protected readonly values = this.authoring.values;
  protected readonly canGoPrevious = this.authoring.canGoPrevious;
  protected readonly canGoNext = this.authoring.canGoNext;
  /** The final protocol section (no next) — where the protocol can be previewed. */
  protected readonly isLastSection = computed(() => !this.canGoNext());

  /** Position of the active section among the numbered sections ("Section 4 of 14"). */
  protected readonly sectionPosition = computed(() => {
    const sec = this.section();
    if (!sec) {
      return null;
    }
    const numbered = this.authoring.sections().filter((s) => s.group !== 'front-matter');
    const index = numbered.findIndex((s) => s.id === sec.id);
    return index >= 0 ? { index: index + 1, total: numbered.length } : null;
  });

  protected readonly sources = this.authoring.sources;

  /** Single document content for a subsection (stored under the subsection id). */
  protected contentFor(subsectionId: string): string {
    const v = this.values()[subsectionId];
    return typeof v === 'string' ? v : '';
  }

  /** Data sources the AI grounded this subsection in (shown above the editor). */
  protected sourcesFor(subsectionId: string): readonly DataSource[] {
    return this.sources()[subsectionId] ?? [];
  }

  protected onContent(subsectionId: string, value: string): void {
    this.authoring.setValue(subsectionId, value);
    this.authoring.save(); // autosave
  }

  /** Focusing a subsection activates the AI panel (recommendations + chat) for it,
   *  reusing any recommendations the auto-generate pipeline already captured. */
  protected focusLeaf(id: string): void {
    this.recommendations.focus(id, this.pipeline.recommendationsFor(id));
    this.ai.scopeTo(id);
  }

  /** Generate an AI-suggested Schedule of Activities (backend SoA builder). */
  protected generateSoa(): void {
    this.soaGen.generate();
  }

  protected previous(): void {
    this.authoring.goPrevious();
  }

  protected next(): void {
    this.authoring.goNext();
  }

  /** Open the read-only protocol document preview (last section). */
  protected preview(): void {
    void this.router.navigate(['preview'], { relativeTo: this.route });
  }

  /** Clear every editor/field in this section. */
  protected reset(): void {
    const sec = this.section();
    if (!sec) {
      return;
    }
    const ids: string[] = [];
    for (const leaf of flattenSubsections(sec.subsections)) {
      ids.push(leaf.id);
      for (const field of leaf.fields ?? []) {
        ids.push(field.id);
      }
    }
    this.authoring.resetValues(ids);
    this.authoring.save();
  }
}
