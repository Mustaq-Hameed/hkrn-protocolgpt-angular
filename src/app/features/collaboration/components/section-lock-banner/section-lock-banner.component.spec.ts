import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SectionLockBannerComponent } from './section-lock-banner.component';

describe('SectionLockBannerComponent', () => {
  let fixture: ComponentFixture<SectionLockBannerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SectionLockBannerComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(SectionLockBannerComponent);
  });

  it('offers to acquire a lock when open', () => {
    fixture.detectChanges();
    let acquired = 0;
    fixture.componentInstance.requestLock.subscribe(() => (acquired += 1));
    fixture.nativeElement.querySelector('.pgpt-btn').click();
    expect(acquired).toBe(1);
  });

  it('offers to request unlock when locked', () => {
    fixture.componentRef.setInput('lockedBy', 'Mara Vos');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.pgpt-lock-banner--locked')).not.toBeNull();
    let unlocked = 0;
    fixture.componentInstance.requestUnlock.subscribe(() => (unlocked += 1));
    fixture.nativeElement.querySelector('.pgpt-btn').click();
    expect(unlocked).toBe(1);
  });
});
