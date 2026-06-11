import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { TenantService } from '../services/tenant.service';

/** Stamps the active tenant id on requests for multi-tenant isolation. */
export const tenantInterceptor: HttpInterceptorFn = (req, next) => {
  const tenantId = inject(TenantService).tenantId();
  if (!tenantId) {
    return next(req);
  }
  return next(req.clone({ setHeaders: { 'X-Tenant-Id': tenantId } }));
};
