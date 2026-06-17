import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthoringStore } from './authoring.store';
import { GenerationPipelineStore, PipelineItem } from './generation-pipeline.store';

const item = (id: string, title: string): PipelineItem => ({
  id,
  title,
  sectionNumber: 1,
  sectionTitle: 'Introduction',
  status: 'queued',
});

describe('GenerationPipelineStore', () => {
  let store: InstanceType<typeof GenerationPipelineStore>;
  let authoring: InstanceType<typeof AuthoringStore>;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    store = TestBed.inject(GenerationPipelineStore);
    authoring = TestBed.inject(AuthoringStore);
    httpMock = TestBed.inject(HttpTestingController);
  });

  it('drafts each subsection, streams content in, and reaches 100% when done', fakeAsync(() => {
    store.start([item('1.3.1', 'Study Rationale'), item('1.3.2', 'Benefit-Risk Assessment')]);
    expect(store.running()).toBe(true);
    expect(store.total()).toBe(2);

    const reqs = httpMock.match((r) => r.url.endsWith('/generation/ui/auto-generate'));
    expect(reqs.length).toBe(2);
    reqs[0].flush({ drafted_text: 'Draft A', recommendations: { recommendations: [{ value: 'X' }] } });
    reqs[1].flush({ drafted_text: 'Draft B', recommendations: { recommendations: [] } });

    tick(500); // let the typewriter stream finish

    // Content streamed into the authoring store as each item completed.
    expect(authoring.values()['1.3.1']).toBe('Draft A');
    expect(authoring.values()['1.3.2']).toBe('Draft B');
    // Recommendations captured for click-to-focus (1.3.1 is decision-making).
    expect(store.recommendationsFor('1.3.1').length).toBe(1);
    // Data sources recorded for the generated subsection.
    expect(authoring.sources()['1.3.1'].length).toBeGreaterThan(0);
    expect(store.progress()).toBe(100);
    expect(store.doneCount()).toBe(2);
    expect(store.running()).toBe(false);
  }));

  it('marks a subsection as error when its draft fails, without blocking the rest', () => {
    store.start([item('1.3.1', 'Study Rationale')]);
    httpMock
      .expectOne((r) => r.url.endsWith('/generation/ui/auto-generate'))
      .flush('boom', { status: 500, statusText: 'Server Error' });
    expect(store.errorCount()).toBe(1);
    expect(store.running()).toBe(false);
  });

  afterEach(() => httpMock.verify());
});
