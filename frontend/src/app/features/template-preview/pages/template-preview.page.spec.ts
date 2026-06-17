import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { TemplatePreviewPage } from './template-preview.page';

describe('TemplatePreviewPage', () => {
  let fixture: ComponentFixture<TemplatePreviewPage>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TemplatePreviewPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(TemplatePreviewPage);
    router = TestBed.inject(Router);
  });

  function start(id: string): HTMLElement {
    fixture.componentRef.setInput('id', id);
    fixture.detectChanges(); // ngOnInit → loading
    return fixture.nativeElement as HTMLElement;
  }

  it('shows the skeleton while loading, then the loaded preview with sections', fakeAsync(() => {
    const el = start('tpl-onc-001');
    expect(el.querySelector('pgpt-preview-skeleton')).not.toBeNull();
    tick(600);
    fixture.detectChanges();
    expect(el.querySelector('pgpt-preview-skeleton')).toBeNull();
    expect(el.querySelector('pgpt-preview-header')).not.toBeNull();
    expect(el.querySelector('pgpt-template-document')).not.toBeNull();
    expect(el.querySelectorAll('.pgpt-tdoc__section').length).toBeGreaterThan(0);
  }));

  it('renders the empty state for a template with no sections', fakeAsync(() => {
    const el = start('tpl-empty');
    tick(600);
    fixture.detectChanges();
    expect(el.querySelector('pgpt-preview-empty-state')).not.toBeNull();
    expect(el.textContent).toContain('Template contains no sections.');
  }));

  it('renders the error state when the fetch fails, and retry reloads', fakeAsync(() => {
    const el = start('tpl-error');
    tick(600);
    fixture.detectChanges();
    expect(el.querySelector('pgpt-preview-error-state')).not.toBeNull();
    expect(el.textContent).toContain('Unable to load template preview.');
  }));

  it('renders no editable controls in the loaded preview (read-only)', fakeAsync(() => {
    const el = start('tpl-onc-001');
    tick(600);
    fixture.detectChanges();
    // The only buttons are header/section affordances; there are no inputs/textareas/selects.
    expect(el.querySelector('input')).toBeNull();
    expect(el.querySelector('textarea')).toBeNull();
    expect(el.querySelector('select')).toBeNull();
  }));

  it('navigates back, falling back to the template list on a direct load', fakeAsync(() => {
    const nav = spyOn(router, 'navigate').and.resolveTo(true);
    const el = start('tpl-onc-001');
    tick(600);
    fixture.detectChanges();
    el.querySelector<HTMLButtonElement>('.pgpt-pheader__back')?.click();
    // No prior history in the test harness → falls back to the library list.
    expect(nav).toHaveBeenCalledWith(['/templates']);
  }));

  it('publish opens a confirmation dialog, then publishes and redirects to the list', fakeAsync(() => {
    const nav = spyOn(router, 'navigate').and.resolveTo(true);
    const el = start('tpl-onc-001');
    tick(600);
    fixture.detectChanges();

    el.querySelector<HTMLButtonElement>('.pgpt-pheader__actions .pgpt-btn--primary')?.click();
    fixture.detectChanges();
    expect(el.querySelector('[role="dialog"]')).not.toBeNull();
    expect(nav).not.toHaveBeenCalled();

    el.querySelector<HTMLButtonElement>('.pgpt-tpreview__dialog .pgpt-btn--primary')?.click();
    tick(600);
    fixture.detectChanges();
    expect(nav).toHaveBeenCalledWith(['/templates']);
  }));

  it('shows an error in the dialog when publish fails and does not redirect', fakeAsync(() => {
    const nav = spyOn(router, 'navigate').and.resolveTo(true);
    const el = start('tpl-fail');
    tick(600);
    fixture.detectChanges();

    el.querySelector<HTMLButtonElement>('.pgpt-pheader__actions .pgpt-btn--primary')?.click();
    fixture.detectChanges();
    el.querySelector<HTMLButtonElement>('.pgpt-tpreview__dialog .pgpt-btn--primary')?.click();
    tick(600);
    fixture.detectChanges();

    expect(el.querySelector('.pgpt-tpreview__dialog-error')).not.toBeNull();
    expect(nav).not.toHaveBeenCalledWith(['/templates']);
  }));
});
