import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StatusBadgeComponent } from './status-badge.component';

describe('StatusBadgeComponent', () => {
  let fixture: ComponentFixture<StatusBadgeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [StatusBadgeComponent] }).compileComponents();
    fixture = TestBed.createComponent(StatusBadgeComponent);
  });

  it('labels and color-codes the status', () => {
    fixture.componentRef.setInput('status', 'approved');
    fixture.detectChanges();
    const badge = fixture.nativeElement.querySelector('.pgpt-status-badge');
    expect(badge.textContent.trim()).toBe('Approved');
    expect(badge.classList).toContain('pgpt-status-badge--approved');
  });

  it('adds the pulse modifier when requested', () => {
    fixture.componentRef.setInput('status', 'generating');
    fixture.componentRef.setInput('pulse', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.pgpt-status-badge--pulse')).not.toBeNull();
  });
});
