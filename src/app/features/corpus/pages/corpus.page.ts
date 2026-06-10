import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { NotificationService } from '@core/services/notification.service';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { RelativeDatePipe } from '@shared/pipes/relative-date.pipe';

type CorpusStatus = 'indexed' | 'ingesting' | 'failed';

interface CorpusSource {
  readonly id: string;
  readonly name: string;
  readonly type: string;
  readonly documentCount: number;
  readonly status: CorpusStatus;
  readonly updatedAt: string;
}

@Component({
  selector: 'pgpt-corpus-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PageHeaderComponent, RelativeDatePipe],
  templateUrl: './corpus.page.html',
  styleUrl: './corpus.page.scss',
})
export class CorpusPage {
  private readonly notify = inject(NotificationService);

  protected readonly sources = signal<readonly CorpusSource[]>([
    { id: 'c1', name: 'ICH Guidelines', type: 'Regulatory', documentCount: 142, status: 'indexed', updatedAt: '2026-05-30T09:00:00Z' },
    { id: 'c2', name: 'ClinicalTrials.gov registry', type: 'Trial registry', documentCount: 38420, status: 'indexed', updatedAt: '2026-06-08T02:00:00Z' },
    { id: 'c3', name: 'FDA Guidance documents', type: 'Regulatory', documentCount: 1290, status: 'indexed', updatedAt: '2026-06-01T11:00:00Z' },
    { id: 'c4', name: 'Internal protocol library', type: 'Private', documentCount: 86, status: 'ingesting', updatedAt: '2026-06-09T07:30:00Z' },
    { id: 'c5', name: 'PubMed abstracts (oncology)', type: 'Literature', documentCount: 54000, status: 'failed', updatedAt: '2026-06-07T18:10:00Z' },
  ]);

  protected readonly totalDocuments = computed(() =>
    this.sources().reduce((sum, s) => sum + s.documentCount, 0),
  );

  protected ingest(): void {
    this.notify.info('Ingestion queued', 'A new corpus ingestion job has been scheduled.');
  }
}
