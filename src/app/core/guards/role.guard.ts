import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models/user.model';

/**
 * Role-based route gate (ARCH.md Section 7). Reads the allowed roles from the
 * route's `data.roles`; denies by bouncing to the dashboard.
 *
 * Usage: `{ path: 'audit', canActivate: [roleGuard], data: { roles: ['regulatory_affairs'] } }`
 */
export const roleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const roles = route.data['roles'] as readonly UserRole[] | undefined;
  if (!roles || roles.length === 0 || auth.hasAnyRole(roles)) {
    return true;
  }
  return router.createUrlTree(['/dashboard']);
};
