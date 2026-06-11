import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AiConfidenceBarComponent } from './ai-confidence-bar.component';

describe('AiConfidenceBarComponent', () => {
  let fixture: ComponentFixture<AiConfidenceBarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AiConfidenceBarComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(AiConfidenceBarComponent);
  });

  it('renders percent and high tier for a strong score', () => {
    fixture.componentRef.setInput('score', 0.92);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.pgpt-confidence--high')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.pgpt-confidence__value').textContent).toContain('92%');
    expect(
      fixture.nativeElement.querySelector('[role="progressbar"]').getAttribute('aria-valuenow'),
    ).toBe('92');
  });

  it('clamps out-of-range scores', () => {
    fixture.componentRef.setInput('score', 1.5);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.pgpt-confidence__value').textContent).toContain('100%');
  });
});
