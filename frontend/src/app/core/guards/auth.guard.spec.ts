import { TestBed } from '@angular/core/testing';
import {
  UrlTree,
  RouterStateSnapshot,
  ActivatedRouteSnapshot,
  provideRouter,
} from '@angular/router';
import { authGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';

function run(url: string): boolean | UrlTree {
  return TestBed.runInInjectionContext(() =>
    authGuard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot),
  ) as boolean | UrlTree;
}

describe('authGuard', () => {
  let auth: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    auth = TestBed.inject(AuthService);
  });

  it('redirects unauthenticated users to login with returnUrl', () => {
    const result = run('/projects');
    expect(result instanceof UrlTree).toBe(true);
    expect((result as UrlTree).toString()).toContain('/auth/login');
    expect((result as UrlTree).toString()).toContain('returnUrl=%2Fprojects');
  });

  it('allows authenticated users', () => {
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
