import { AuthSession } from '@core/models/user.model';
import { Tenant } from '@core/models/tenant.model';

/**
 * DEV-ONLY scaffolding.
 *
 * There is no Keycloak/backend in the foundation build, so this seeds a local
 * session purely to make the authenticated shell reviewable in `ng serve`.
 * It is gated behind `!environment.production` at every call site and must
 * never be wired into a production build (ARCH.md Rule 6.1.5 — real tokens
 * still live in memory only and arrive via the OIDC flow once it exists).
 */
export function makeDevSession(): { session: AuthSession; tenant: Tenant } {
  const tenant: Tenant = {
    id: 'tenant-dev',
    name: 'Karithera Demo Sponsor',
    slug: 'demo-sponsor',
    part11Enabled: true,
  };

  const session: AuthSession = {
    accessToken: 'dev.placeholder.token',
    expiresAt: Date.now() + 8 * 60 * 60 * 1000,
    mfaVerified: true,
    user: {
      id: 'user-dev',
      email: 'contact@karithera.com',
      firstName: 'Avery',
      lastName: 'Lindgren',
      displayName: 'Avery Lindgren',
      roles: ['regulatory_affairs', 'medical_writer', 'tenant_admin', 'platform_admin'],
      tenantId: tenant.id,
      mfaEnabled: true,
    },
  };

  return { session, tenant };
}
