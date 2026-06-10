import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { RecommendationStore } from './recommendation.store';
import { AuthoringStore } from './authoring.store';

const AUTO_RESP = {
  status: 'SUCCESS',
  drafted_text: 'Draft grounded in NSCLC for this subsection.',
  recommendations: {
    section: 'X',
    subsection: '',
    recommendations: [
      { value: 'Observational / Natural Course Study' },
      { value: '3-arm parallel group randomization (1:1:1 ratio)' },
      { value: 'Masking to minimize bias', recommendation_type: 'Design', frequency: 12 },
    ],
  },
};
const REGEN_RESP = { status: 'SUCCESS', drafted_text: 'Masking to minimize bias. Rewritten draft.' };

describe('RecommendationStore', () => {
  let store: InstanceType<typeof RecommendationStore>;
  let authoring: InstanceType<typeof AuthoringStore>;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    authoring = TestBed.inject(AuthoringStore);
    store = TestBed.inject(RecommendationStore);
    httpMock = TestBed.inject(HttpTestingController);
    authoring.setActive('s1');
    authoring.setValue('si.indication', 'NSCLC');
  });

  afterEach(() => httpMock.verify());

  const flushAuto = (): void =>
    httpMock.expectOne((r) => r.url.endsWith('/generation/ui/auto-generate')).flush(AUTO_RESP);
  const flushRegen = (): void =>
    httpMock.expectOne((r) => r.url.endsWith('/generation/ui/regenerate')).flush(REGEN_RESP);

  it('generate inserts drafted_text and renders items for decision-making subsections', () => {
    store.generate('1.3.1'); // Study Rationale — recommendation-enabled
    expect(store.generating()).toBe(true);
    flushAuto();
    expect(store.generating()).toBe(false);
    expect(store.subsectionId()).toBe('1.3.1');
    expect(authoring.values()['1.3.1']).toContain('NSCLC');
    expect(store.hasItems()).toBe(true);
    expect(store.descriptive()).toBe(false);
    expect(store.subsectionTitle()).toBe('Study Rationale');
  });

  it('inserts the draft but shows no recommendations for descriptive subsections', () => {
    store.generate('1.1.1'); // Disease Overview — descriptive (Generate-only)
    flushAuto();
    expect(authoring.values()['1.1.1']).toContain('NSCLC');
    expect(store.hasItems()).toBe(false);
    expect(store.descriptive()).toBe(true);
  });

  it('select is single-select and toggles off when re-selected', () => {
    store.generate('1.3.1');
    flushAuto();
    store.select(1);
    expect(store.selectedIndex()).toBe(1);
    expect(store.canRegenerate()).toBe(true);
    store.select(2);
    expect(store.selectedIndex()).toBe(2);
    store.select(2);
    expect(store.selectedIndex()).toBeNull();
    expect(store.canRegenerate()).toBe(false);
  });

  it('regenerate requires a selection and replaces the editor content', () => {
    store.generate('1.3.1');
    flushAuto();
    const drafted = authoring.values()['1.3.1'] as string;
    store.regenerate(); // no selection → no-op (no request)
    expect(authoring.values()['1.3.1']).toBe(drafted);

    store.select(2); // "Masking to minimize bias"
    store.regenerate();
    flushRegen();
    const replaced = authoring.values()['1.3.1'] as string;
    expect(replaced).not.toBe(drafted);
    expect(replaced).toContain('Masking to minimize bias');
  });
});
