import { TestBed } from '@angular/core/testing';
import { RouterStateSnapshot, ActivatedRouteSnapshot, UrlTree, provideRouter } from '@angular/router';
import { authGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';

function run(url: string): boolean | UrlTree {
  return TestBed.runInInjectionContext(() =>
    authGuard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot),
  ) as boolean | UrlTree;
}

describe('authGuard (login removed — auto-seeds a session)', () => {
  let auth: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    auth = TestBed.inject(AuthService);
  });

  it('seeds a session and allows access when unauthenticated', () => {
    expect(auth.isAuthenticated()).toBe(false);
    expect(run('/dashboard')).toBe(true);
    expect(auth.isAuthenticated()).toBe(true);
  });

  it('allows access when already authenticated', () => {
    auth.setSession({
      accessToken: 't',
      expiresAt: Date.now() + 60_000,
      mfaVerified: false,
      user: {
        id: 'u',
        email: 'e@k.com',
        firstName: 'A',
        lastName: 'B',
        displayName: 'A B',
        roles: ['medical_writer'],
        tenantId: 't',
        mfaEnabled: false,
      },
    });
    expect(run('/projects')).toBe(true);
  });
});
