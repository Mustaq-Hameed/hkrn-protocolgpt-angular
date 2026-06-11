import { ChangeDetectionStrategy, Component, OnInit, computed, inject } from '@angular/core';
import { AiGenerationStore } from '@stores/ai-generation.store';
import { NotificationService } from '@core/services/notification.service';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { AiConfidenceBarComponent } from '@shared/components/ai-confidence-bar/ai-confidence-bar.component';
import { CitationChipComponent } from '@shared/components/citation-chip/citation-chip.component';
import { SkeletonLoaderComponent } from '@shared/components/skeleton-loader/skeleton-loader.component';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';
import { Citation } from '@shared/types/ai.model';

@Component({
  selector: 'pgpt-ai-review-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    PageHeaderComponent,
    AiConfidenceBarComponent,
    CitationChipComponent,
    SkeletonLoaderComponent,
    EmptyStateComponent,
  ],
  templateUrl: './ai-review.page.html',
  styleUrl: './ai-review.page.scss',
})
export class AiReviewPage implements OnInit {
  private readonly store = inject(AiGenerationStore);
  private readonly notify = inject(NotificationService);

  protected readonly loading = this.store.reviewLoading;
  protected readonly items = this.store.reviewItems;
  protected readonly pendingCount = computed(
    () => this.items().filter((i) => i.decision === 'pending').length,
  );

  ngOnInit(): void {
    if (this.items().length === 0) {
      this.store.loadReview();
    }
  }

  protected accept(id: string): void {
    this.store.decideReview(id, 'accepted');
    this.notify.success('Accepted', 'Generated content merged into the protocol.');
  }

  protected reject(id: string): void {
    this.store.decideReview(id, 'rejected');
    this.notify.info('Rejected', 'Generated content was discarded.');
  }

  protected onCitation(citation: Citation): void {
    this.notify.info(`Source [${citation.index}]`, `${citation.source} — ${citation.title}`);
  }
}
