import { HttpInterceptorFn } from '@angular/common/http';

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * 21 CFR Part 11 audit trail (ARCH.md Rule 6.5.3): every mutating call carries
 * a client-generated correlation id and timestamp so the backend audit log can
 * tie a UI action to the resulting record change.
 */
export const auditInterceptor: HttpInterceptorFn = (req, next) => {
  if (!MUTATING_METHODS.has(req.method.toUpperCase())) {
    return next(req);
  }
  return next(
    req.clone({
      setHeaders: {
        'X-Correlation-Id': crypto.randomUUID(),
        'X-Client-Timestamp': new Date().toISOString(),
      },
    }),
  );
};
