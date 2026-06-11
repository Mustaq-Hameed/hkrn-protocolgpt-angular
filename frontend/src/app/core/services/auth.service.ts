import { Injectable, computed, signal } from '@angular/core';
import { AuthSession, User, UserRole } from '../models/user.model';

/**
 * Holds the authenticated session in memory only.
 *
 * ARCH.md Rule 6.1.5 — tokens are NEVER written to localStorage or
 * sessionStorage. On hard refresh the app re-authenticates via the
 * Keycloak silent-SSO flow (handled by the auth feature), not by reading
 * persisted state.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _session = signal<AuthSession | null>(null);

  /** Current session (read-only view). */
  readonly session = this._session.asReadonly();

  readonly currentUser = computed<User | null>(() => this._session()?.user ?? null);

  readonly isAuthenticated = computed<boolean>(() => {
    const s = this._session();
    return s !== null && s.expiresAt > Date.now();
  });

  /** True only when the active session has cleared an MFA challenge. */
  readonly isMfaVerified = computed<boolean>(() => this._session()?.mfaVerified ?? false);

  /** Raw bearer token for the auth interceptor. Null when signed out/expired. */
  token(): string | null {
    const s = this._session();
    if (!s || s.expiresAt <= Date.now()) {
      return null;
    }
    return s.accessToken;
  }

  hasRole(role: UserRole): boolean {
    return this.currentUser()?.roles.includes(role) ?? false;
  }

  hasAnyRole(roles: readonly UserRole[]): boolean {
    const user = this.currentUser();
    if (!user) {
      return false;
    }
    return roles.some((r) => user.roles.includes(r));
  }

  setSession(session: AuthSession): void {
    this._session.set(session);
  }

  markMfaVerified(): void {
    this._session.update((s) => (s ? { ...s, mfaVerified: true } : s));
  }

  clearSession(): void {
    this._session.set(null);
  }
}
