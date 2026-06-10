import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VersionIndicatorComponent } from './version-indicator.component';

describe('VersionIndicatorComponent', () => {
  let fixture: ComponentFixture<VersionIndicatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VersionIndicatorComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(VersionIndicatorComponent);
  });

  it('renders the version label', () => {
    fixture.componentRef.setInput('version', '3.2');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.pgpt-version__label').textContent).toContain('v3.2');
  });

  it('flags draft versions', () => {
    fixture.componentRef.setInput('version', '0.4');
    fixture.componentRef.setInput('draft', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.pgpt-version--draft')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.pgpt-version__tag').textContent.trim()).toBe('draft');
  });
});
