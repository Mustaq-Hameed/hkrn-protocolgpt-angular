import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PreviewEmptyStateComponent } from './preview-empty-state.component';

describe('PreviewEmptyStateComponent', () => {
  let fixture: ComponentFixture<PreviewEmptyStateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PreviewEmptyStateComponent] }).compileComponents();
    fixture = TestBed.createComponent(PreviewEmptyStateComponent);
  });

  it('shows the default no-sections message', () => {
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Template contains no sections.');
  });

  it('accepts a custom message', () => {
    fixture.componentRef.setInput('message', 'Nothing here yet.');
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Nothing here yet.');
  });
});
