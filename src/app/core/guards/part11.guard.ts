import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * 21 CFR Part 11 gate (ARCH.md Rule 6.5.1): approval / e-signature routes
 * require an authenticated session that has cleared an active MFA challenge.
 */
export const part11Guard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isAuthenticated() && auth.isMfaVerified()) {
    return true;
  }
  return router.createUrlTree(['/auth/mfa'], {
    queryParams: { returnUrl: state.url },
  });
};
