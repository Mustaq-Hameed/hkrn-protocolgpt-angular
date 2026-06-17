import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, delay, map, of, throwError } from 'rxjs';
import { environment } from '@env/environment';
import { ApiResponse } from '@core/models/api-response.model';
import { TemplatePreview } from '../models/template-preview.model';
import { mockPreviewFor } from '@mock';

/** Simulated network latency for the dev/mock path. */
const MOCK_LATENCY_MS = 600;

/**
 * Loads a read-only template preview. Mock-backed in dev (so the feature is
 * demonstrable without the backend); calls the real `/templates/:id/preview`
 * endpoint in production. RxJS is confined to this async boundary — the page
 * holds all view state in signals.
 */
@Injectable({ providedIn: 'root' })
export class TemplatePreviewService {
  readonly endpoint = `${environment.apiBaseUrl}/templates`;

  private readonly http = inject(HttpClient);

  getPreview(id: string): Observable<TemplatePreview> {
    if (environment.useMockData) {
      const preview = mockPreviewFor(id);
      return preview
        ? of(preview).pipe(delay(MOCK_LATENCY_MS))
        : throwError(() => new Error('Template preview not found')).pipe(delay(MOCK_LATENCY_MS));
    }
    // TODO(backend): real endpoint — active when useMockData = false.
    return this.http
      .get<ApiResponse<TemplatePreview>>(`${this.endpoint}/${id}/preview`)
      .pipe(map((r) => r.data));
  }

  /** Publish a template. Mock-backed now (ids containing "fail" error). */
  publish(id: string): Observable<void> {
    if (environment.useMockData) {
      return id.includes('fail')
        ? throwError(() => new Error('Publish failed')).pipe(delay(MOCK_LATENCY_MS))
        : of(undefined).pipe(delay(MOCK_LATENCY_MS));
    }
    // TODO(backend): real endpoint — active when useMockData = false.
    return this.http
      .post<ApiResponse<void>>(`${this.endpoint}/${id}/publish`, {})
      .pipe(map(() => undefined));
  }
}
