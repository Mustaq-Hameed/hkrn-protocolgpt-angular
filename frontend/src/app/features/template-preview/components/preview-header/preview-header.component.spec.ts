import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PreviewHeaderComponent } from './preview-header.component';

describe('PreviewHeaderComponent', () => {
  let fixture: ComponentFixture<PreviewHeaderComponent>;
  let component: PreviewHeaderComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PreviewHeaderComponent] }).compileComponents();
    fixture = TestBed.createComponent(PreviewHeaderComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('name', 'Oncology Template');
    fixture.componentRef.setInput('status', 'in_review');
    fixture.componentRef.setInput('version', '1.3');
    fixture.componentRef.setInput('updatedAt', '2026-06-09T14:20:00.000Z');
    fixture.detectChanges();
  });

  it('renders the template name, status badge and version', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.pgpt-pheader__name')?.textContent).toContain('Oncology Template');
    expect(el.querySelector('pgpt-status-badge')).not.toBeNull();
    expect(el.querySelector('pgpt-version-indicator')).not.toBeNull();
    expect(el.textContent).toContain('Updated');
  });

  it('emits back / publish / close from the action buttons', () => {
    const el: HTMLElement = fixture.nativeElement;
    let back = false;
    let publish = false;
    let close = false;
    component.back.subscribe(() => (back = true));
    component.publish.subscribe(() => (publish = true));
    component.closePreview.subscribe(() => (close = true));

    el.querySelector<HTMLButtonElement>('.pgpt-pheader__back')?.click();
    el.querySelector<HTMLButtonElement>('.pgpt-btn--primary')?.click();
    el.querySelector<HTMLButtonElement>('.pgpt-btn--ghost')?.click();

    expect(back).toBe(true);
    expect(publish).toBe(true);
    expect(close).toBe(true);
  });
});
