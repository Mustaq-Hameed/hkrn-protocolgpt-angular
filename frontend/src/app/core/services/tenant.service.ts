import { Injectable, computed, signal } from '@angular/core';
import { Tenant } from '../models/tenant.model';

/** Active tenant context; its id is attached to every request by the tenant interceptor. */
@Injectable({ providedIn: 'root' })
export class TenantService {
  private readonly _current = signal<Tenant | null>(null);

  readonly current = this._current.asReadonly();
  readonly tenantId = computed<string | null>(() => this._current()?.id ?? null);
  readonly isPart11Enabled = computed<boolean>(() => this._current()?.part11Enabled ?? false);

  setTenant(tenant: Tenant): void {
    this._current.set(tenant);
  }

  clear(): void {
    this._current.set(null);
  }
}
