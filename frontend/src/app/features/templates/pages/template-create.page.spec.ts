import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { Router, provideRouter } from '@angular/router';
import { TemplateStore } from '@stores/template.store';
import { TemplateCreatePage } from './template-create.page';

describe('TemplateCreatePage', () => {
  let fixture: ComponentFixture<TemplateCreatePage>;
  let el: HTMLElement;

  beforeEach(async () => {
    localStorage.removeItem('pgpt.templates.custom');
    await TestBed.configureTestingModule({
      imports: [TemplateCreatePage],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(TemplateCreatePage);
    fixture.detectChanges();
    el = fixture.nativeElement;
  });

  afterEach(() => localStorage.removeItem('pgpt.templates.custom'));

  it('renders the blueprint form and the live document preview', () => {
    expect(el.querySelector('#tnew-name')).not.toBeNull();
    expect(el.querySelector('#tnew-description')).not.toBeNull();
    expect(el.querySelector('pgpt-template-document')).not.toBeNull();
  });

  it('renders the standard 15-section paginated protocol document', () => {
    expect(el.querySelectorAll('.pgpt-tdoc__section').length).toBe(15);
    // Cover page + one page per section.
    expect(el.querySelectorAll('.pgpt-tdoc__page').length).toBe(16);
    expect(el.querySelector('.pgpt-tdoc')?.textContent).toContain('Introduction');
  });

  it('shows the "coming soon" notice for section editing', () => {
    expect(el.querySelector('.pgpt-tnew__soon')?.textContent).toContain('Coming soon');
  });

  it('reflects the template name live in the document', () => {
    const name: HTMLInputElement = el.querySelector('#tnew-name')!;
    name.value = 'Ophthalmology Phase II';
    name.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(el.querySelector('.pgpt-tdoc__title')?.textContent).toContain('Ophthalmology Phase II');
  });

  it('submits a valid template (description optional) and returns to the library', () => {
    const store = TestBed.inject(TemplateStore);
    const add = spyOn(store, 'addTemplate').and.callThrough();
    const nav = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
    el.querySelector<HTMLButtonElement>('.pgpt-tnew__bar-actions .pgpt-btn--primary')?.click();
    expect(add).toHaveBeenCalled();
    expect(nav).toHaveBeenCalledWith(['/templates']);
  });

  it('blocks submit and shows an error when the name is cleared', () => {
    const store = TestBed.inject(TemplateStore);
    const add = spyOn(store, 'addTemplate').and.callThrough();
    const name: HTMLInputElement = el.querySelector('#tnew-name')!;
    name.value = '';
    name.dispatchEvent(new Event('input'));
    el.querySelector<HTMLButtonElement>('.pgpt-tnew__bar-actions .pgpt-btn--primary')?.click();
    fixture.detectChanges();
    expect(add).not.toHaveBeenCalled();
    expect(el.querySelector('.pgpt-field__error')).not.toBeNull();
  });
});
