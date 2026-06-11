import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ConfidenceTier, confidenceTier } from '@shared/types/ai.model';

/** Horizontal AI confidence meter, color-banded high/medium/low (ARCH.md §3.1). */
@Component({
  selector: 'pgpt-ai-confidence-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './ai-confidence-bar.component.html',
  styleUrl: './ai-confidence-bar.component.scss',
})
export class AiConfidenceBarComponent {
  /** 0–1 confidence score. */
  readonly score = input.required<number>();
  readonly showLabel = input<boolean>(true);

  protected readonly tier = computed<ConfidenceTier>(() => confidenceTier(this.score()));
  protected readonly percent = computed(() => Math.round(Math.min(1, Math.max(0, this.score())) * 100));
}
