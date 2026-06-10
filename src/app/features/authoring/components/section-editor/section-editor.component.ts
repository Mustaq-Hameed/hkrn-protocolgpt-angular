import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { SoaGridComponent } from '@features/soa/components/soa-grid/soa-grid.component';
import { NotificationService } from '@core/services/notification.service';
import { RichTextEditorComponent } from './rich-text-editor/rich-text-editor.component';
import { flattenSubsections } from '../../models/protocol-template.model';
import { ProtocolExportService } from '../../services/protocol-export.service';
import { SoaGenerationService } from '../../services/soa-generation.service';
import { soaMarkdownToHtml } from '../../services/soa-markdown.util';
import { AuthoringStore } from '../../stores/authoring.store';
import { ProtocolAiStore } from '../../stores/protocol-ai.store';
import { RecommendationStore } from '../../stores/recommendation.store';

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
  private readonly exporter = inject(ProtocolExportService);
  private readonly notify = inject(NotificationService);
  private readonly soaGen = inject(SoaGenerationService);

  protected readonly soaGenerating = this.soaGen.generating;
  protected readonly soaSuggestion = this.soaGen.soa;
  /** SoA suggestion rendered from Markdown to safe HTML (table, headings, lists). */
  protected readonly soaSuggestionHtml = computed(() => soaMarkdownToHtml(this.soaSuggestion()));

  protected readonly section = this.authoring.activeSection;
  protected readonly values = this.authoring.values;
  protected readonly canGoPrevious = this.authoring.canGoPrevious;
  protected readonly canGoNext = this.authoring.canGoNext;
  protected readonly sentToDraft = this.authoring.sentToDraft;
  /** The final protocol section (no next) — where the protocol is sent to draft. */
  protected readonly isLastSection = computed(() => !this.canGoNext());

  /** Single document content for a subsection (stored under the subsection id). */
  protected contentFor(subsectionId: string): string {
    const v = this.values()[subsectionId];
    return typeof v === 'string' ? v : '';
  }

  protected onContent(subsectionId: string, value: string): void {
    this.authoring.setValue(subsectionId, value);
    this.authoring.save(); // autosave
  }

  /** Generate this subsection via the backend (inserts draft + renders items). */
  protected generate(id: string): void {
    this.recommendations.generate(id);
    this.ai.scopeTo(id);
  }

  protected askAi(id: string): void {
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

  /** Send the completed protocol to draft (last section) — enables export. */
  protected sendToDraft(): void {
    this.authoring.sendToDraft();
    this.notify.success('Sent to draft', 'Your protocol is ready to export.');
  }

  protected exportPdf(): void {
    this.exporter.exportPdf();
    this.notify.info('Export to PDF', 'Opening the print dialog — choose “Save as PDF”.');
  }

  protected exportWord(): void {
    this.exporter.exportWord();
    this.notify.success('Export to Word', 'Your .doc file is downloading.');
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
