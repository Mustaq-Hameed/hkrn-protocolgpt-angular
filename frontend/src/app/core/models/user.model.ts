/** Roles defined in ARCH.md Section 7 — drives route access and capability gating. */
export type UserRole =
  | 'medical_writer'
  | 'regulatory_affairs'
  | 'clinical_ops'
  | 'sponsor_pi'
  | 'biostatistician'
  | 'tenant_admin'
  | 'platform_admin';

export interface User {
  readonly id: string;
  readonly email: string;
  readonly firstName: string;
  readonly lastName: string;
  readonly displayName: string;
  readonly roles: readonly UserRole[];
  readonly tenantId: string;
  readonly mfaEnabled: boolean;
  readonly avatarUrl?: string;
}

/**
 * Authenticated session. The access token lives here in memory only —
 * never persisted to localStorage/sessionStorage (ARCH.md Rule 6.1.5).
 */
export interface AuthSession {
  readonly accessToken: string;
  readonly expiresAt: number;
  readonly user: User;
  readonly mfaVerified: boolean;
}
