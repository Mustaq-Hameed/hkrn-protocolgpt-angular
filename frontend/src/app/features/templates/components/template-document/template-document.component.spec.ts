import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TemplateDocumentComponent } from './template-document.component';

describe('TemplateDocumentComponent', () => {
  let fixture: ComponentFixture<TemplateDocumentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TemplateDocumentComponent] }).compileComponents();
    fixture = TestBed.createComponent(TemplateDocumentComponent);
    fixture.componentRef.setInput('title', 'My Protocol Template');
    fixture.detectChanges();
  });

  it('renders the title and the standard 15-section document', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.pgpt-tdoc__title')?.textContent).toContain('My Protocol Template');
    expect(el.querySelectorAll('.pgpt-tdoc__section').length).toBe(15);
    expect(el.textContent).toContain('Introduction');
  });

  it('does not render any editable form controls (read-only)', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('input')).toBeNull();
    expect(el.querySelector('textarea')).toBeNull();
  });
});
