import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PreviewSectionComponent } from './preview-section.component';
import { PreviewSection } from '../../models/template-preview.model';

const SECTION: PreviewSection = {
  id: 's1',
  number: 1,
  order: 1,
  title: 'Study Synopsis',
  description: 'Top-level summary.',
  layout: 'double',
  fields: [
    { id: 'a', type: 'text', label: 'Title', order: 2 },
    { id: 'b', type: 'text', label: 'Number', order: 1 },
    { id: 'hidden', type: 'text', label: 'Internal', order: 3, visible: false },
  ],
  groups: [
    { id: 'g1', title: 'Contacts', order: 1, fields: [{ id: 'c', type: 'email', label: 'Email', order: 1 }] },
  ],
};

describe('PreviewSectionComponent', () => {
  let fixture: ComponentFixture<PreviewSectionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PreviewSectionComponent] }).compileComponents();
    fixture = TestBed.createComponent(PreviewSectionComponent);
  });

  function render(section: PreviewSection): HTMLElement {
    fixture.componentRef.setInput('section', section);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  /** Sections start collapsed; expand to inspect the body. */
  function expand(el: HTMLElement): void {
    el.querySelector<HTMLButtonElement>('.pgpt-psection__toggle')?.click();
    fixture.detectChanges();
  }

  it('renders number, title and description', () => {
    const el = render(SECTION);
    expect(el.querySelector('.pgpt-psection__number')?.textContent).toContain('1');
    expect(el.querySelector('.pgpt-psection__title')?.textContent).toContain('Study Synopsis');
    expect(el.querySelector('.pgpt-psection__desc')?.textContent).toContain('Top-level summary.');
  });

  it('starts collapsed and shows a subsection/field summary', () => {
    const el = render(SECTION);
    expect(el.querySelector('.pgpt-psection__body')).toBeNull();
    expect(el.querySelector('.pgpt-psection__toggle')?.getAttribute('aria-expanded')).toBe('false');
    expect(el.querySelector('.pgpt-psection__summary')?.textContent).toContain('1 subsections');
  });

  it('omits hidden fields and orders visible ones by configured order', () => {
    const el = render(SECTION);
    expand(el);
    const labels = Array.from(el.querySelectorAll('.pgpt-pfield__label')).map((l) => l.textContent?.trim());
    expect(labels.some((l) => l?.includes('Internal'))).toBe(false);
    // "Number" (order 1) before "Title" (order 2) in the direct grid.
    const directLabels = labels.filter((l) => l?.includes('Title') || l?.includes('Number'));
    expect(directLabels[0]).toContain('Number');
  });

  it('renders nested groups with their own fields', () => {
    const el = render(SECTION);
    expand(el);
    expect(el.querySelector('.pgpt-psection__group-title')?.textContent).toContain('Contacts');
    expect(el.textContent).toContain('Email');
  });

  it('splits a numbered group title into a number pill and a name', () => {
    const el = render({
      id: 's3',
      number: 3,
      order: 3,
      title: 'Numbered',
      groups: [
        { id: 'g', title: '1.1.1 Disease Overview', fields: [{ id: 'x', type: 'text', label: 'X', order: 1 }] },
      ],
    });
    expand(el);
    expect(el.querySelector('.pgpt-psection__group-num')?.textContent).toContain('1.1.1');
    expect(el.querySelector('.pgpt-psection__group-title')?.textContent?.trim()).toBe('Disease Overview');
  });

  it('collapses and expands on toggle (allowed read-only action)', () => {
    const el = render(SECTION);
    // Collapsed by default.
    expect(el.querySelector('.pgpt-psection__body')).toBeNull();
    expand(el);
    expect(el.querySelector('.pgpt-psection__body')).not.toBeNull();
    expect(el.querySelector('.pgpt-psection__toggle')?.getAttribute('aria-expanded')).toBe('true');
  });

  it('shows "No fields configured." for an empty section', () => {
    const el = render({ id: 's2', number: 2, order: 2, title: 'Empty', fields: [] });
    expand(el);
    expect(el.querySelector('.pgpt-psection__empty')?.textContent).toContain('No fields configured.');
  });
});
