import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthoringStore } from '../../stores/authoring.store';
import { RecommendationStore } from '../../stores/recommendation.store';
import { RecommendationPanelComponent } from './recommendation-panel.component';

const AUTO_RESP = {
  status: 'SUCCESS',
  drafted_text: 'Draft.',
  recommendations: {
    recommendations: [
      { value: 'Observational / Natural Course Study' },
      { value: '3-arm parallel group randomization', recommendation_type: 'Design', frequency: 9 },
      { value: 'Masking to minimize bias' },
    ],
  },
};

describe('RecommendationPanelComponent', () => {
  let fixture: ComponentFixture<RecommendationPanelComponent>;
  let store: InstanceType<typeof RecommendationStore>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecommendationPanelComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    TestBed.inject(AuthoringStore).setActive('s1');
    store = TestBed.inject(RecommendationStore);
    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(RecommendationPanelComponent);
    fixture.detectChanges();
  });

  const flushAuto = (): void =>
    httpMock.expectOne((r) => r.url.endsWith('/generation/ui/auto-generate')).flush(AUTO_RESP);

  it('shows the AI Recommendations title and empty state initially', () => {
    expect(fixture.nativeElement.querySelector('.pgpt-recop__title').textContent).toContain(
      'AI Recommendations',
    );
    expect(fixture.nativeElement.querySelector('.pgpt-recop__empty').textContent).toContain(
      'Generate a subsection to view recommendations',
    );
  });

  it('does not render the docked AI chat (temporarily hidden)', () => {
    expect(fixture.nativeElement.querySelector('pgpt-ai-chat-panel')).toBeNull();
  });

  it('renders a single-select checkbox list (with source) for a decision-making subsection', () => {
    store.generate('1.3.1'); // Study Rationale — recommendation-enabled
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.pgpt-recop__loading')).not.toBeNull();
    flushAuto();
    fixture.detectChanges();
    const checkboxes: NodeListOf<HTMLInputElement> =
      fixture.nativeElement.querySelectorAll('.pgpt-recop__checkbox');
    expect(checkboxes.length).toBeGreaterThan(1);
    expect(fixture.nativeElement.querySelector('.pgpt-recop__source')).not.toBeNull(); // source metadata
    const regenerate: HTMLButtonElement = fixture.nativeElement.querySelector('.pgpt-recop__regenerate');
    expect(regenerate.disabled).toBe(true);
    checkboxes[1].click();
    fixture.detectChanges();
    expect(store.selectedIndex()).toBe(1);
    expect(regenerate.disabled).toBe(false);
  });

  it('shows a descriptive note (no cards) for Generate-only subsections', () => {
    store.generate('1.1.1'); // Disease Overview — descriptive
    flushAuto();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.pgpt-recop__checkbox')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('descriptive content');
  });
});
