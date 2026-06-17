import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PreviewErrorStateComponent } from './preview-error-state.component';

describe('PreviewErrorStateComponent', () => {
  let fixture: ComponentFixture<PreviewErrorStateComponent>;
  let component: PreviewErrorStateComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PreviewErrorStateComponent] }).compileComponents();
    fixture = TestBed.createComponent(PreviewErrorStateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('shows the default error message', () => {
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Unable to load template preview.');
  });

  it('emits retry and back', () => {
    const el: HTMLElement = fixture.nativeElement;
    let retry = false;
    let back = false;
    component.retry.subscribe(() => (retry = true));
    component.back.subscribe(() => (back = true));
    el.querySelector<HTMLButtonElement>('.pgpt-btn--primary')?.click();
    el.querySelector<HTMLButtonElement>('.pgpt-btn--secondary')?.click();
    expect(retry).toBe(true);
    expect(back).toBe(true);
  });
});
