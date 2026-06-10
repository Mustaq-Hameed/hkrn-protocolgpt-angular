import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { SoaService } from '../../services/soa.service';
import { SoaHeaderRowComponent } from './soa-header-row/soa-header-row.component';
import { SoaActivityRowComponent } from './soa-activity-row/soa-activity-row.component';
import { SoaRow } from '../../soa.model';

/**
 * Schedule of Activities matrix. Sticky header + sticky first column with a
 * toggleable cell per activity×visit (ARCH.md §6.3 grid roles).
 */
@Component({
  selector: 'pgpt-soa-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SoaHeaderRowComponent, SoaActivityRowComponent],
  templateUrl: './soa-grid.component.html',
  styleUrl: './soa-grid.component.scss',
})
export class SoaGridComponent {
  private readonly soa = inject(SoaService);

  protected readonly visits = this.soa.visits;

  protected readonly rows = computed<readonly SoaRow[]>(() =>
    this.soa.activities().map((activity) => ({
      activity,
      cells: this.soa.visits().map((visit) => ({
        visit,
        scheduled: this.soa.isScheduled(activity.id, visit.id),
      })),
    })),
  );

  protected readonly cols = computed(
    () => `240px repeat(${this.visits().length}, minmax(var(--soa-cell-min-w), 1fr))`,
  );

  protected onToggle(activityId: string, visitId: string): void {
    this.soa.toggle(activityId, visitId);
  }
}
