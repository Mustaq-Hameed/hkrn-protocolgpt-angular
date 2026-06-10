import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NotificationService } from '@core/services/notification.service';
import { TenantService } from '@core/services/tenant.service';
import { PageHeaderComponent } from '@shared/components/page-header/page-header.component';
import { UserRole } from '@core/models/user.model';

interface ManagedUser {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly role: UserRole;
  readonly active: boolean;
}

@Component({
  selector: 'pgpt-admin-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PageHeaderComponent],
  templateUrl: './admin.page.html',
  styleUrl: './admin.page.scss',
})
export class AdminPage {
  private readonly notify = inject(NotificationService);
  private readonly tenant = inject(TenantService);

  protected readonly tenantName = this.tenant.current;

  protected readonly users = signal<readonly ManagedUser[]>([
    { id: 'u1', name: 'Avery Lindgren', email: 'avery@karithera.com', role: 'regulatory_affairs', active: true },
    { id: 'u2', name: 'Mara Vos', email: 'mara@karithera.com', role: 'medical_writer', active: true },
    { id: 'u3', name: 'Reza Khan', email: 'reza@karithera.com', role: 'regulatory_affairs', active: true },
    { id: 'u4', name: 'Lin Park', email: 'lin@karithera.com', role: 'clinical_ops', active: true },
    { id: 'u5', name: 'Sam Doyle', email: 'sam@karithera.com', role: 'biostatistician', active: false },
    { id: 'u6', name: 'Priya Rao', email: 'priya@karithera.com', role: 'tenant_admin', active: true },
  ]);

  protected roleLabel(role: UserRole): string {
    return role.replace(/_/g, ' ');
  }

  protected invite(): void {
    this.notify.success('Invitation sent', 'The user will receive an email to join the workspace.');
  }
}
