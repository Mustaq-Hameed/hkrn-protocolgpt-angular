import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { AiReviewPage } from './ai-review.page';

describe('AiReviewPage', () => {
  let fixture: ComponentFixture<AiReviewPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AiReviewPage],
      providers: [provideHttpClient()],
    }).compileComponents();
    fixture = TestBed.createComponent(AiReviewPage);
  });

  it('loads and renders generated review items', fakeAsync(() => {
    fixture.detectChanges();
    tick(400);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.pgpt-review__card').length).toBe(3);
    expect(fixture.componentInstance['pendingCount']()).toBe(3);
  }));

  it('accepts an item and updates its decision', fakeAsync(() => {
    fixture.detectChanges();
    tick(400);
    fixture.componentInstance['accept']('r-1');
    fixture.detectChanges();
    expect(fixture.componentInstance['pendingCount']()).toBe(2);
    expect(
      fixture.nativeElement.querySelector('.pgpt-review__decision--accepted'),
    ).not.toBeNull();
  }));
});
