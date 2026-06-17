// =============================================================================
// mock-backend.interceptor.ts — serves the backend POST endpoints from @mock
// data while running frontend-only (environment.useMockData = true). Registered
// in app.config so the running app never needs a backend; it is NOT added to
// unit-test TestBeds, so HTTP-mocking specs are unaffected.
//
// To integrate the real backend: remove this from app.config's withInterceptors
// and delete the mock/ folder.
// =============================================================================

import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { Observable, delay, of } from 'rxjs';
import { environment } from '@env/environment';
import { AutoGenerateRequest, RegenerateRequest } from '@features/authoring/models/generation.model';
import { mockAutoGenerate, mockRegenerate, mockSoa } from './generation.mock';

/** A 200 response carrying mock data, with a little simulated latency. */
function ok<T>(body: T): Observable<HttpResponse<T>> {
  return of(new HttpResponse({ status: 200, body })).pipe(delay(600));
}

export const mockBackendInterceptor: HttpInterceptorFn = (req, next) => {
  if (!environment.useMockData) {
    return next(req);
  }

  const url = req.url;

  if (req.method === 'POST' && url.endsWith('/generation/ui/auto-generate')) {
    return ok(mockAutoGenerate((req.body ?? {}) as AutoGenerateRequest));
  }
  if (req.method === 'POST' && url.endsWith('/generation/ui/regenerate')) {
    return ok(mockRegenerate((req.body ?? {}) as RegenerateRequest));
  }
  if (req.method === 'POST' && url.endsWith('/generation/ui/generate-soa')) {
    return ok({ status: 'SUCCESS', soa: mockSoa() });
  }

  // Anything else falls through (other endpoints are mocked in-service via @mock).
  return next(req);
};
