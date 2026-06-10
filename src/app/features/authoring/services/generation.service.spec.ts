import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AutoGenerateResponse, RegenerateResponse } from '../models/generation.model';
import { GenerationService } from './generation.service';

describe('GenerationService', () => {
  let service: GenerationService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(GenerationService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('targets the existing backend UI endpoints', () => {
    expect(service.autoGenerateEndpoint).toContain('/generation/ui/auto-generate');
    expect(service.regenerateEndpoint).toContain('/generation/ui/regenerate');
  });

  it('POSTs auto-generate and parses drafted_text + recommendations.recommendations', () => {
    let result: AutoGenerateResponse | undefined;
    service
      .autoGenerate({ disease_name: 'NSCLC', phase: 'Phase 2', section_name: '3 Study Design', target_area: 'Oncology' })
      .subscribe((r) => (result = r));
    const req = httpMock.expectOne((r) => r.url.endsWith('/generation/ui/auto-generate'));
    expect(req.request.method).toBe('POST');
    expect(req.request.body.disease_name).toBe('NSCLC');
    req.flush({
      status: 'SUCCESS',
      drafted_text: 'Draft for NSCLC.',
      recommendations: { section: 'X', subsection: '', recommendations: [{ value: 'A' }, { value: 'B' }] },
    });
    expect(result?.drafted_text).toContain('NSCLC');
    expect(result?.recommendations.recommendations.length).toBe(2);
  });

  it('POSTs regenerate with the current draft + selection', () => {
    let result: RegenerateResponse | undefined;
    service
      .regenerate({ disease_name: 'NSCLC', current_draft: 'old', selected_recommendation: 'Masking to minimize bias' })
      .subscribe((r) => (result = r));
    const req = httpMock.expectOne((r) => r.url.endsWith('/generation/ui/regenerate'));
    expect(req.request.method).toBe('POST');
    expect(req.request.body.selected_recommendation).toBe('Masking to minimize bias');
    req.flush({ status: 'SUCCESS', drafted_text: 'Masking to minimize bias rewritten.' });
    expect(result?.drafted_text).toContain('Masking to minimize bias');
  });
});
