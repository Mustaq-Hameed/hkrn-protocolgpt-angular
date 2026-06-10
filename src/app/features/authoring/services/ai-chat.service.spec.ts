import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AiChatService } from './ai-chat.service';
import { AuthoringStore } from '../stores/authoring.store';
import { RecommendationStore } from '../stores/recommendation.store';

describe('AiChatService', () => {
  let service: AiChatService;
  let authoring: InstanceType<typeof AuthoringStore>;
  let recommendations: InstanceType<typeof RecommendationStore>;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(AiChatService);
    authoring = TestBed.inject(AuthoringStore);
    recommendations = TestBed.inject(RecommendationStore);
    httpMock = TestBed.inject(HttpTestingController);
    authoring.setActive('s1');
  });

  it('assembles subsection-scoped context with study info and draft', () => {
    authoring.setValue('si.indication', 'NSCLC');
    authoring.setValue('1.1.1', 'Draft content here.');
    const ctx = service.contextFor('1.1.1');
    expect(ctx?.subsectionTitle).toBe('Disease Overview');
    expect(ctx?.currentDraft).toContain('Draft content here.');
    expect(ctx?.studyInformation).toContain('NSCLC');
  });

  it('includes the selected recommendation in context + reply', () => {
    recommendations.generate('1.3.1'); // recommendation-enabled subsection
    httpMock.expectOne((r) => r.url.endsWith('/generation/ui/auto-generate')).flush({
      status: 'SUCCESS',
      drafted_text: 'Draft.',
      recommendations: { recommendations: [{ value: 'A' }, { value: 'B' }, { value: 'Masking to minimize bias' }] },
    });
    recommendations.select(2);
    const ctx = service.contextFor('1.3.1');
    expect(ctx?.selectedRecommendation).toBe('Masking to minimize bias');
    expect(service.reply('1.3.1', 'tighten this')).toContain('Masking to minimize bias');
  });

  it('keeps replies scoped to the subsection', () => {
    expect(service.reply('1.1.1', 'expand epidemiology')).toContain('Disease Overview');
  });
});
