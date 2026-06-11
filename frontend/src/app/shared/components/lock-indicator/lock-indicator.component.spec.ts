import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LockIndicatorComponent } from './lock-indicator.component';

describe('LockIndicatorComponent', () => {
  let fixture: ComponentFixture<LockIndicatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [LockIndicatorComponent] }).compileComponents();
    fixture = TestBed.createComponent(LockIndicatorComponent);
  });

  it('shows a generic locked label by default', () => {
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.pgpt-lock__text').textContent.trim()).toBe('Locked');
  });

  it('names the lock holder', () => {
    fixture.componentRef.setInput('lockedBy', 'Mara Vos');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.pgpt-lock__text').textContent).toContain('Mara Vos');
  });
});
