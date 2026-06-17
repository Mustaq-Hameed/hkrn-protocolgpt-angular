import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { makeDevSession } from '@mock';
import { AuthService } from '../services/auth.service';
import { TenantService } from '../services/tenant.service';

/**
 * The login flow has been removed — the app opens straight into the dashboard.
 * This guard ensures a session exists, seeding a local one when none is present.
 *
 * NOTE: seeding is dev scaffolding. When a real OIDC flow is reintroduced, this
 * should gate on `auth.isAuthenticated()` and redirect to the identity provider
 * instead of fabricating a session.
 */
export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  if (!auth.isAuthenticated()) {
    const { session, tenant } = makeDevSession();
    auth.setSession(session);
    inject(TenantService).setTenant(tenant);
  }
  return true;
};
