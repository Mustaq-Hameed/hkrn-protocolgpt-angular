import {
  ApplicationConfig,
  provideZonelessChangeDetection,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withComponentInputBinding, withInMemoryScrolling, withViewTransitions } from '@angular/router';
import { provideHttpClient, withInterceptors, withFetch } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { tenantInterceptor } from './core/interceptors/tenant.interceptor';
import { auditInterceptor } from './core/interceptors/audit.interceptor';
import { errorInterceptor } from './core/interceptors/error.interceptor';
// Frontend-only: serves backend POSTs from @mock when environment.useMockData
// is true. Remove this (and the mock/ folder) when integrating the real backend.
import { mockBackendInterceptor } from '@mock';

/**
 * Root application providers.
 *
 * - Zoneless change detection (signals-first, ARCH.md §6.1/§6.4).
 * - Fetch-based HttpClient so the SSE generation flow shares one HTTP stack.
 * - Functional interceptors only (ARCH.md Rule 6.1.8). Order matters:
 *   auth → tenant → audit (request decoration) then error (response handling).
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withViewTransitions(),
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }),
    ),
    provideHttpClient(
      withFetch(),
      withInterceptors([authInterceptor, tenantInterceptor, auditInterceptor, errorInterceptor, mockBackendInterceptor]),
    ),
    provideAnimationsAsync(),
  ],
};
