import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { GenerationPipelineStore, PipelineItem } from '../../stores/generation-pipeline.store';

interface PipelineGroup {
  readonly sectionNumber: number;
  readonly sectionTitle: string;
  readonly items: readonly PipelineItem[];
}

/**
 * Floating progress panel for the protocol auto-generation pipeline. Shows the
 * overall progress and a live, per-subsection status list while the document is
 * drafted in the background. Collapsible; dismissible once the run finishes.
 */
@Component({
  selector: 'pgpt-generation-pipeline',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './generation-pipeline.component.html',
  styleUrl: './generation-pipeline.component.scss',
})
export class GenerationPipelineComponent {
  private readonly store = inject(GenerationPipelineStore);

  protected readonly running = this.store.running;
  protected readonly hasItems = this.store.hasItems;
  protected readonly total = this.store.total;
  protected readonly completed = this.store.completed;
  protected readonly doneCount = this.store.doneCount;
  protected readonly errorCount = this.store.errorCount;
  protected readonly progress = this.store.progress;
  protected readonly current = this.store.current;

  protected readonly collapsed = signal(true);

  /** Items grouped by their parent section for a readable checklist. */
  protected readonly groups = computed<readonly PipelineGroup[]>(() => {
    const out: PipelineGroup[] = [];
    for (const item of this.store.items()) {
      const last = out[out.length - 1];
      if (last && last.sectionNumber === item.sectionNumber) {
        (last.items as PipelineItem[]).push(item);
      } else {
        out.push({ sectionNumber: item.sectionNumber, sectionTitle: item.sectionTitle, items: [item] });
      }
    }
    return out;
  });

  protected toggle(): void {
    this.collapsed.update((c) => !c);
  }

  protected dismiss(): void {
    this.store.dismiss();
  }
}
