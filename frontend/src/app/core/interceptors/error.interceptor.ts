import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';
import { ApiResponse } from '../models/api-response.model';

/** Centralized HTTP error handling: surfaces a toast; clears the session on 401. */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const notifications = inject(NotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        // Login flow removed — the auth guard re-seeds a session on the next route.
        auth.clearSession();
        void router.navigate(['/dashboard']);
      } else if (error.status === 0) {
        notifications.error('Network error', 'Unable to reach the server. Check your connection.');
      } else {
        notifications.error('Request failed', extractMessage(error));
      }
      return throwError(() => error);
    }),
  );
};

function extractMessage(error: HttpErrorResponse): string {
  const body = error.error as Partial<ApiResponse<unknown>> | string | null;
  if (typeof body === 'string' && body.length > 0) {
    return body;
  }
  if (body && typeof body === 'object') {
    if (body.errors?.length) {
      return body.errors.map((e) => e.message).join(' · ');
    }
    if (body.message) {
      return body.message;
    }
  }
  return error.statusText || 'An unexpected error occurred.';
}
