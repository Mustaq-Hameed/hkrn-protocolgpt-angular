import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { AuditService } from '@core/services/audit.service';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { SearchBarComponent } from '@shared/components/search-bar/search-bar.component';
import { EmptyStateComponent } from '@shared/components/empty-state/empty-state.component';
import { RelativeDatePipe } from '@shared/pipes/relative-date.pipe';

@Component({
  selector: 'pgpt-audit-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PageHeaderComponent, SearchBarComponent, EmptyStateComponent, RelativeDatePipe],
  templateUrl: './audit.page.html',
  styleUrl: './audit.page.scss',
})
export class AuditPage {
  private readonly audit = inject(AuditService);

  protected readonly query = signal('');

  protected readonly events = computed(() => {
    const q = this.query().trim().toLowerCase();
    const all = this.audit.events();
    if (q.length === 0) {
      return all;
    }
    return all.filter(
      (e) =>
        e.action.toLowerCase().includes(q) ||
        e.actor.toLowerCase().includes(q) ||
        (e.target?.toLowerCase().includes(q) ?? false),
    );
  });
}
