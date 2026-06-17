import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { Router, provideRouter } from '@angular/router';
import { AuthoringStore } from '../stores/authoring.store';
import { ProtocolPreviewPage } from './protocol-preview.page';

describe('ProtocolPreviewPage', () => {
  let fixture: ComponentFixture<ProtocolPreviewPage>;
  let authoring: InstanceType<typeof AuthoringStore>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProtocolPreviewPage],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();
    authoring = TestBed.inject(AuthoringStore);
    fixture = TestBed.createComponent(ProtocolPreviewPage);
  });

  it('renders the title page, table of contents and all 15 sections', () => {
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.pgpt-pdoc__doc-title')).not.toBeNull();
    expect(el.querySelector('.pgpt-pdoc__toc')?.textContent).toContain('Table of Contents');
    expect(el.querySelectorAll('.pgpt-pdoc__section').length).toBe(15);
    expect(el.querySelector('.pgpt-pdoc__toc-list')?.textContent).toContain('Introduction');
  });

  it('shows authored content and an undrafted note for empty subsections', () => {
    authoring.setValue('1.1.1', 'Drafted pathophysiology text.');
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Drafted pathophysiology text.');
    expect(el.querySelector('.pgpt-pdoc__undrafted')).not.toBeNull(); // other subsections still empty
  });

  it('navigates back to the studio for the project', () => {
    const router = TestBed.inject(Router);
    const nav = spyOn(router, 'navigate').and.resolveTo(true);
    fixture.componentRef.setInput('projectId', 'p-1');
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    el.querySelector<HTMLButtonElement>('.pgpt-pdoc__back')?.click();
    expect(nav).toHaveBeenCalledWith(['/protocol-studio', 'p-1']);
  });
});
