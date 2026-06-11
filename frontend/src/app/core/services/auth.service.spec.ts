import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { AuthSession, User } from '../models/user.model';

function makeUser(): User {
  return {
    id: 'u-1',
    email: 'writer@karithera.com',
    firstName: 'Mara',
    lastName: 'Vos',
    displayName: 'Mara Vos',
    roles: ['medical_writer'],
    tenantId: 't-1',
    mfaEnabled: true,
  };
}

function makeSession(overrides: Partial<AuthSession> = {}): AuthSession {
  return {
    accessToken: 'token-abc',
    expiresAt: Date.now() + 60_000,
    user: makeUser(),
    mfaVerified: false,
    ...overrides,
  };
}

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthService);
  });

  it('starts unauthenticated with no token', () => {
    expect(service.isAuthenticated()).toBe(false);
    expect(service.token()).toBeNull();
    expect(service.currentUser()).toBeNull();
  });

  it('exposes the token and user once a session is set', () => {
    service.setSession(makeSession());
    expect(service.isAuthenticated()).toBe(true);
    expect(service.token()).toBe('token-abc');
    expect(service.currentUser()?.email).toBe('writer@karithera.com');
  });

  it('treats an expired session as unauthenticated and returns no token', () => {
    service.setSession(makeSession({ expiresAt: Date.now() - 1 }));
    expect(service.isAuthenticated()).toBe(false);
    expect(service.token()).toBeNull();
  });

  it('resolves roles via hasRole / hasAnyRole', () => {
    service.setSession(makeSession());
    expect(service.hasRole('medical_writer')).toBe(true);
    expect(service.hasRole('platform_admin')).toBe(false);
    expect(service.hasAnyRole(['platform_admin', 'medical_writer'])).toBe(true);
  });

  it('marks MFA verified', () => {
    service.setSession(makeSession());
    expect(service.isMfaVerified()).toBe(false);
    service.markMfaVerified();
    expect(service.isMfaVerified()).toBe(true);
  });

  it('clears the session on sign out', () => {
    service.setSession(makeSession());
    service.clearSession();
    expect(service.isAuthenticated()).toBe(false);
    expect(service.token()).toBeNull();
  });
});
