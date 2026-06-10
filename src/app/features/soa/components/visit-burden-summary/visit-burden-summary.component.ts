import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { SoaVisit } from '../../soa.model';

export interface VisitBurden {
  readonly visit: SoaVisit;
  readonly count: number;
}

/** Mini bar chart of assessment burden per visit. */
@Component({
  selector: 'pgpt-visit-burden-summary',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './visit-burden-summary.component.html',
  styleUrl: './visit-burden-summary.component.scss',
})
export class VisitBurdenSummaryComponent {
  readonly burden = input.required<readonly VisitBurden[]>();

  protected readonly max = computed(() =>
    this.burden().reduce((m, b) => Math.max(m, b.count), 1),
  );

  protected pct(count: number): number {
    return Math.round((count / this.max()) * 100);
  }
}
