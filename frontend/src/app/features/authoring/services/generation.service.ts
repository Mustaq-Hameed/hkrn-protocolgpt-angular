import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import {
  AutoGenerateRequest,
  AutoGenerateResponse,
  RegenerateRequest,
  RegenerateResponse,
} from '../models/generation.model';

/**
 * HTTP client for the parallel-agent backend (PGPT-STORY-011). Consumes the
 * backend's two UI endpoints directly — Generate and Regenerate are served by
 * the live FastAPI service (no mock fallback).
 */
@Injectable({ providedIn: 'root' })
export class GenerationService {
  readonly autoGenerateEndpoint = `${environment.apiBaseUrl}/generation/ui/auto-generate`;
  readonly regenerateEndpoint = `${environment.apiBaseUrl}/generation/ui/regenerate`;

  private readonly http = inject(HttpClient);

  // Frontend-only: mockBackendInterceptor (@mock) serves these POSTs from mock
  // data when environment.useMockData is true — the service itself stays a pure
  // HTTP client (the dormant integration seam).

  /** Drafting agent + recommendation agent. */
  autoGenerate(request: AutoGenerateRequest): Observable<AutoGenerateResponse> {
    return this.http.post<AutoGenerateResponse>(this.autoGenerateEndpoint, request);
  }

  /** Redraft agent — rewrites the current draft around the chosen recommendation. */
  regenerate(request: RegenerateRequest): Observable<RegenerateResponse> {
    return this.http.post<RegenerateResponse>(this.regenerateEndpoint, request);
  }
}
