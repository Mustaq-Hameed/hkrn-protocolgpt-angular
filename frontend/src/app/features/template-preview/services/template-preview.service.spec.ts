import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TemplatePreviewService } from './template-preview.service';
import { TemplatePreview } from '../models/template-preview.model';

describe('TemplatePreviewService (dev/mock path)', () => {
  let service: TemplatePreviewService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(TemplatePreviewService);
  });

  it('resolves a full preview with sections for a known id', fakeAsync(() => {
    let result: TemplatePreview | undefined;
    service.getPreview('tpl-onc-001').subscribe((p) => (result = p));
    tick(600);
    expect(result?.meta.name).toContain('Oncology');
    expect(result?.sections.length).toBeGreaterThan(0);
  }));

  it('resolves the real ICH E6(R3) 15-section structure for the standard library template', fakeAsync(() => {
    let result: TemplatePreview | undefined;
    service.getPreview('standard-template').subscribe((p) => (result = p));
    tick(600);
    expect(result?.meta.name).toContain('ICH E6(R3)');
    expect(result?.sections.length).toBe(15);
    // Sections render in the correct sequence (AC-2): §1 first, §15 last.
    expect(result?.sections[0].title).toContain('Introduction');
    expect(result?.sections[0].number).toBe(1);
    expect(result?.sections[14].title).toBe('References');
    expect(result?.sections[14].number).toBe(15);
  }));

  it('resolves an empty-section preview for the empty fixture', fakeAsync(() => {
    let result: TemplatePreview | undefined;
    service.getPreview('tpl-empty').subscribe((p) => (result = p));
    tick(600);
    expect(result?.sections.length).toBe(0);
  }));

  it('errors for the error fixture id', fakeAsync(() => {
    let errored = false;
    service.getPreview('tpl-error').subscribe({ error: () => (errored = true) });
    tick(600);
    expect(errored).toBe(true);
  }));

  it('falls back to the sample preview for an unknown id (echoing the id)', fakeAsync(() => {
    let result: TemplatePreview | undefined;
    service.getPreview('some-real-template').subscribe((p) => (result = p));
    tick(600);
    expect(result?.meta.id).toBe('some-real-template');
    expect(result?.sections.length).toBeGreaterThan(0);
  }));

  it('publishes successfully for a normal id', fakeAsync(() => {
    let done = false;
    service.publish('tpl-onc-001').subscribe(() => (done = true));
    tick(600);
    expect(done).toBe(true);
  }));

  it('errors when publishing an id flagged to fail', fakeAsync(() => {
    let errored = false;
    service.publish('tpl-fail').subscribe({ error: () => (errored = true) });
    tick(600);
    expect(errored).toBe(true);
  }));
});
