import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SoaGenerationService } from './soa-generation.service';
import { AuthoringStore } from '../stores/authoring.store';

describe('SoaGenerationService', () => {
  let service: SoaGenerationService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(SoaGenerationService);
    httpMock = TestBed.inject(HttpTestingController);
    TestBed.inject(AuthoringStore).setValue('si.indication', 'Stargardt Disease');
  });

  afterEach(() => httpMock.verify());

  it('targets the generate-soa endpoint', () => {
    expect(service.endpoint).toContain('/generation/ui/generate-soa');
  });

  it('POSTs the study anchors and stores the returned SoA', () => {
    expect(service.generating()).toBe(false);
    service.generate();
    expect(service.generating()).toBe(true);

    const req = httpMock.expectOne((r) => r.url.endsWith('/generation/ui/generate-soa'));
    expect(req.request.method).toBe('POST');
    expect(req.request.body.disease_name).toBe('Stargardt Disease');
    req.flush({ status: 'SUCCESS', soa: '# Schedule of Activities\n| BCVA | FAF |' });

    expect(service.generating()).toBe(false);
    expect(service.soa()).toContain('Schedule of Activities');
  });
});
