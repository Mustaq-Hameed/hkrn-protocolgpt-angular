import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReviewRound } from '../../collaboration.model';
import { ReviewRoundPanelComponent } from './review-round-panel.component';

const ROUND: ReviewRound = {
  id: 'rr-1',
  number: 1,
  status: 'open',
  critiques: [
    { id: 'a', author: 'X', severity: 'major', message: 'm1', resolved: false, createdAt: '' },
    { id: 'b', author: 'Y', severity: 'minor', message: 'm2', resolved: true, createdAt: '' },
  ],
};

describe('ReviewRoundPanelComponent', () => {
  let fixture: ComponentFixture<ReviewRoundPanelComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReviewRoundPanelComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(ReviewRoundPanelComponent);
    fixture.componentRef.setInput('round', ROUND);
    fixture.detectChanges();
  });

  it('renders critiques and the open count', () => {
    expect(fixture.nativeElement.querySelectorAll('pgpt-critique-item').length).toBe(2);
    expect(fixture.nativeElement.querySelector('.pgpt-review-round__count').textContent).toContain('1 open');
  });
});
