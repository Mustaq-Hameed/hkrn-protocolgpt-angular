import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { RecommendationService } from './recommendation.service';
import { AuthoringStore } from '../stores/authoring.store';

describe('RecommendationService', () => {
  let service: RecommendationService;
  let authoring: InstanceType<typeof AuthoringStore>;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(RecommendationService);
    authoring = TestBed.inject(AuthoringStore);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('maps Study Information into the auto-generate payload', () => {
    authoring.setValue('si.indication', 'Pancreatic Carcinoma');
    authoring.setValue('si.studyPhase', 'Phase 3');
    authoring.setValue('si.therapeuticArea', 'Oncology');
    const req = service.autoGenerateRequest('1.1.1');
    expect(req.disease_name).toBe('Pancreatic Carcinoma');
    expect(req.phase).toBe('Phase 3');
    expect(req.target_area).toBe('Oncology');
    // section_name carries the SUBSECTION being drafted, not the parent section.
    expect(req.section_name).toContain('Disease Overview');
    expect(req.section_name).toContain('1.1.1');
  });

  it('generate POSTs and resolves drafted_text + recommendation items', () => {
    authoring.setValue('si.indication', 'NSCLC');
    let drafted = '';
    let count = 0;
    service.generate('1.1.1').subscribe((r) => {
      drafted = r.drafted_text;
      count = r.recommendations.recommendations.length;
    });
    httpMock.expectOne((r) => r.url.endsWith('/generation/ui/auto-generate')).flush({
      status: 'SUCCESS',
      drafted_text: 'NSCLC draft.',
      recommendations: { recommendations: [{ value: 'A' }, { value: 'B' }] },
    });
    expect(drafted.length).toBeGreaterThan(0);
    expect(count).toBe(2);
  });

  it('regenerate forwards the current draft and selected recommendation', () => {
    let drafted = '';
    service.regenerate('current draft', 'Masking to minimize bias').subscribe((r) => (drafted = r.drafted_text));
    const req = httpMock.expectOne((r) => r.url.endsWith('/generation/ui/regenerate'));
    expect(req.request.body.current_draft).toBe('current draft');
    expect(req.request.body.selected_recommendation).toBe('Masking to minimize bias');
    req.flush({ status: 'SUCCESS', drafted_text: 'Masking to minimize bias rewritten.' });
    expect(drafted).toContain('Masking to minimize bias');
  });
});
