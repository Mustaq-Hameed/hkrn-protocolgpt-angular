import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '@env/environment';
import { FieldValue } from '../models/protocol-template.model';
import { AuthoringStore } from '../stores/authoring.store';

interface SoaResponse {
  readonly soa: string;
}

/**
 * Calls the backend SoA builder (`/ui/generate-soa`) to produce an AI-suggested
 * Schedule of Activities grounded in comparable protocols. The result is a
 * read-only suggestion shown alongside the editable SoA grid.
 */
@Injectable({ providedIn: 'root' })
export class SoaGenerationService {
  readonly endpoint = `${environment.apiBaseUrl}/generation/ui/generate-soa`;

  private readonly http = inject(HttpClient);
  private readonly authoring = inject(AuthoringStore);

  readonly soa = signal<string>('');
  readonly generating = signal<boolean>(false);

  generate(): void {
    this.generating.set(true);
    // Frontend-only: mockBackendInterceptor (@mock) serves this POST from mock
    // data when environment.useMockData is true — service stays a pure HTTP client.
    this.http
      .post<SoaResponse>(this.endpoint, {
        disease_name: this.studyValue('si.indication', 'the target indication'),
        phase: this.studyValue('si.studyPhase', 'the planned phase'),
        target_area: this.studyValue('si.therapeuticArea', 'Ophthalmology'),
      })
      .subscribe({
        next: (r) => {
          this.soa.set(r.soa);
          this.generating.set(false);
        },
        error: () => this.generating.set(false),
      });
  }

  private studyValue(id: string, fallback: string): string {
    const value: FieldValue | undefined = this.authoring.values()[id];
    return typeof value === 'string' && value.trim().length > 0 ? value.trim() : fallback;
  }
}
