import { Directive, inject, input } from '@angular/core';
import { AuditService } from '@core/services/audit.service';

/**
 * Records an audit event when the host element is clicked (ARCH.md §6.5).
 *
 * Usage: `<button appAuditClick="Exported protocol" auditTarget="NCT-04821">Export</button>`
 */
@Directive({
  selector: '[appAuditClick]',
  host: { '(click)': 'onClick()' },
})
export class AuditClickDirective {
  private readonly audit = inject(AuditService);

  readonly appAuditClick = input.required<string>();
  readonly auditTarget = input<string>();

  protected onClick(): void {
    this.audit.record(this.appAuditClick(), this.auditTarget());
  }
}
