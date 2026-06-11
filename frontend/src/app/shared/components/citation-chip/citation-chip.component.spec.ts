import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Citation } from '@shared/types/ai.model';
import { CitationChipComponent } from './citation-chip.component';

const CITATION: Citation = {
  id: 'c-1',
  index: 1,
  source: 'ICH E6(R3)',
  title: 'GCP',
  snippet: 'Good clinical practice…',
  confidence: 0.9,
};

describe('CitationChipComponent', () => {
  let fixture: ComponentFixture<CitationChipComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [CitationChipComponent] }).compileComponents();
    fixture = TestBed.createComponent(CitationChipComponent);
    fixture.componentRef.setInput('citation', CITATION);
    fixture.detectChanges();
  });

  it('shows the index and source', () => {
    expect(fixture.nativeElement.querySelector('.pgpt-citation-chip__index').textContent.trim()).toBe('1');
    expect(fixture.nativeElement.querySelector('.pgpt-citation-chip__source').textContent).toContain(
      'ICH E6(R3)',
    );
  });

  it('emits the citation on click', () => {
    let emitted: Citation | undefined;
    fixture.componentInstance.selectCitation.subscribe((c) => (emitted = c));
    fixture.nativeElement.querySelector('.pgpt-citation-chip').click();
    expect(emitted?.id).toBe('c-1');
  });
});
