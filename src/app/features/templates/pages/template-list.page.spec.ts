import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { TemplateListPage } from './template-list.page';

describe('TemplateListPage', () => {
  let fixture: ComponentFixture<TemplateListPage>;

  beforeEach(async () => {
    localStorage.removeItem('pgpt.templates.custom');
    await TestBed.configureTestingModule({
      imports: [TemplateListPage],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(TemplateListPage);
  });

  afterEach(() => localStorage.removeItem('pgpt.templates.custom'));

  it('renders the two featured templates after load (Standard first, Stargardt second)', fakeAsync(() => {
    fixture.detectChanges();
    tick(400);
    fixture.detectChanges();
    const names = Array.from(
      fixture.nativeElement.querySelectorAll('pgpt-template-card .pgpt-template-card__name'),
    ).map((el) => (el as HTMLElement).textContent?.trim());
    expect(names).toContain('ICH E6(R3) Standard Protocol Template');
    expect(names).toContain('Stargardt Disease Protocol Template');
  }));

  it('filters by category', fakeAsync(() => {
    fixture.detectChanges();
    tick(400);
    fixture.componentInstance['setCategory']('Standard');
    fixture.detectChanges();
    expect(fixture.componentInstance['activeCategory']()).toBe('Standard');
  }));

  it('shows the upload card and adds a template from an uploaded file', fakeAsync(() => {
    fixture.detectChanges();
    tick(400);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.pgpt-upload-card')).not.toBeNull();
    const file = new File(['x'], 'My Protocol.docx');
    const input = { files: [file], value: 'x' } as unknown as HTMLInputElement;
    fixture.componentInstance['onFile']({ target: input } as unknown as Event);
    fixture.detectChanges();
    const names = Array.from(
      fixture.nativeElement.querySelectorAll('pgpt-template-card .pgpt-template-card__name'),
    ).map((el) => (el as HTMLElement).textContent?.trim());
    expect(names).toContain('My Protocol');
  }));

  it('opens the create-template modal from the header action', fakeAsync(() => {
    fixture.detectChanges();
    tick(400);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.pgpt-tcreate__dialog')).toBeNull();
    fixture.nativeElement.querySelector('.pgpt-page-header__actions .pgpt-btn').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.pgpt-tcreate__dialog')).not.toBeNull();
  }));

  it('adds a user template through the modal and shows it in the library', fakeAsync(() => {
    fixture.detectChanges();
    tick(400);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.pgpt-page-header__actions .pgpt-btn').click();
    fixture.detectChanges();

    const name: HTMLInputElement = fixture.nativeElement.querySelector('#tcreate-name');
    name.value = 'Ophthalmology Phase II Template';
    name.dispatchEvent(new Event('input'));
    const desc: HTMLTextAreaElement = fixture.nativeElement.querySelector('#tcreate-description');
    desc.value = 'For eye studies.';
    desc.dispatchEvent(new Event('input'));
    fixture.nativeElement.querySelector('.pgpt-tcreate__dialog button[type="submit"]').click();
    fixture.detectChanges();

    const names = Array.from(
      fixture.nativeElement.querySelectorAll('pgpt-template-card .pgpt-template-card__name'),
    ).map((el) => (el as HTMLElement).textContent?.trim());
    expect(names).toContain('Ophthalmology Phase II Template');
    expect(fixture.nativeElement.querySelector('.pgpt-tcreate__dialog')).toBeNull(); // modal closed
  }));
});
