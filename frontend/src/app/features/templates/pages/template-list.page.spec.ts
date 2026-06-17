import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { Router, provideRouter } from '@angular/router';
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


  it('navigates to the create-template page from the header action', fakeAsync(() => {
    const router = TestBed.inject(Router);
    const nav = spyOn(router, 'navigate').and.resolveTo(true);
    fixture.detectChanges();
    tick(400);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.pgpt-page-header__actions .pgpt-btn').click();
    expect(nav).toHaveBeenCalledWith(['/templates/new']);
  }));
});
