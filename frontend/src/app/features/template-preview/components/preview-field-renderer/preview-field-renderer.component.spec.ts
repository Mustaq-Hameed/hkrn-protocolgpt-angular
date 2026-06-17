import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PreviewFieldRendererComponent } from './preview-field-renderer.component';
import { PreviewField } from '../../models/template-preview.model';

describe('PreviewFieldRendererComponent', () => {
  let fixture: ComponentFixture<PreviewFieldRendererComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PreviewFieldRendererComponent] }).compileComponents();
    fixture = TestBed.createComponent(PreviewFieldRendererComponent);
  });

  function render(field: PreviewField): HTMLElement {
    fixture.componentRef.setInput('field', field);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('renders the label, required marker and help text', () => {
    const el = render({
      id: 'f', type: 'text', label: 'Protocol Title', order: 1, required: true, helpText: 'The full title.',
    });
    expect(el.querySelector('.pgpt-pfield__label')?.textContent).toContain('Protocol Title');
    expect(el.querySelector('.pgpt-pfield__req')).not.toBeNull();
    expect(el.querySelector('.pgpt-pfield__help')?.textContent).toContain('The full title.');
  });

  it('is strictly read-only — renders no editable form controls', () => {
    const el = render({ id: 'f', type: 'text', label: 'Name', order: 1, defaultValue: 'ACME' });
    expect(el.querySelector('input')).toBeNull();
    expect(el.querySelector('textarea')).toBeNull();
    expect(el.querySelector('select')).toBeNull();
    expect(el.querySelector('button')).toBeNull();
    expect(el.querySelector('[aria-readonly="true"]')).not.toBeNull();
  });

  it('renders all radio options and marks the default as selected', () => {
    const el = render({
      id: 'f', type: 'radio', label: 'Arm', order: 1, defaultValue: 'b',
      options: [{ label: 'A', value: 'a' }, { label: 'B', value: 'b' }],
    });
    const choices = el.querySelectorAll('.pgpt-pfield__choice');
    expect(choices.length).toBe(2);
    expect(el.querySelector('.pgpt-pfield__choice--on')?.textContent).toContain('B');
  });

  it('renders multiselect chips with defaults highlighted', () => {
    const el = render({
      id: 'f', type: 'multiselect', label: 'Tumours', order: 1, defaultValue: ['x'],
      options: [{ label: 'X', value: 'x' }, { label: 'Y', value: 'y' }],
    });
    expect(el.querySelectorAll('.pgpt-pfield__chip').length).toBe(2);
    expect(el.querySelectorAll('.pgpt-pfield__chip--on').length).toBe(1);
  });

  it('summarises validation metadata as read-only rules', () => {
    const el = render({
      id: 'f', type: 'number', label: 'Enrolment', order: 1, required: true,
      validationRules: { min: 1, max: 500 },
    });
    const rules = Array.from(el.querySelectorAll('.pgpt-pfield__rule')).map((r) => r.textContent);
    expect(rules).toContain('Required');
    expect(rules.some((r) => r?.includes('Min 1'))).toBe(true);
    expect(rules.some((r) => r?.includes('Max 500'))).toBe(true);
  });

  it('shows the custom component name for custom fields', () => {
    const el = render({ id: 'f', type: 'custom', label: 'SoA', order: 1, customComponent: 'SoA Grid' });
    expect(el.querySelector('.pgpt-pfield__box--custom')?.textContent).toContain('SoA Grid');
  });

  it('renders a toggle in its default on/off state', () => {
    const el = render({ id: 'f', type: 'toggle', label: 'Central Review', order: 1, defaultValue: true });
    expect(el.querySelector('.pgpt-pfield__switch--on')).not.toBeNull();
    expect(el.querySelector('.pgpt-pfield__toggle')?.textContent).toContain('On');
  });

  it('renders currency/percentage adornments', () => {
    const el = render({
      id: 'f', type: 'currency', label: 'Cost', order: 1, defaultValue: 4200,
      displaySettings: { prefix: '$' },
    });
    expect(el.querySelector('.pgpt-pfield__adorn')?.textContent).toContain('$');
    expect(el.querySelector('.pgpt-pfield__value')?.textContent).toContain('4200');
  });

  it('renders a table field with its configured columns', () => {
    const el = render({
      id: 'f', type: 'table', label: 'Visits', order: 1,
      displaySettings: { columns: ['Visit', 'Day'], rows: 2 },
    });
    expect(el.querySelectorAll('.pgpt-pfield__table th').length).toBe(2);
    expect(el.querySelectorAll('.pgpt-pfield__table tbody tr').length).toBe(2);
  });

  it('renders display-only types without field chrome', () => {
    const heading = render({ id: 'h', type: 'heading', label: 'Section A', order: 1 });
    expect(heading.querySelector('.pgpt-pfield__display-heading')?.textContent).toContain('Section A');
    expect(heading.querySelector('.pgpt-pfield__head')).toBeNull();

    const divider = render({ id: 'd', type: 'divider', label: '', order: 2 });
    expect(divider.querySelector('hr.pgpt-pfield__divider')).not.toBeNull();
  });

  it('marks disabled fields and notes them in the rules', () => {
    const el = render({ id: 'f', type: 'text', label: 'Locked', order: 1, disabled: true });
    expect(el.querySelector('.pgpt-pfield--disabled')).not.toBeNull();
    const rules = Array.from(el.querySelectorAll('.pgpt-pfield__rule')).map((r) => r.textContent);
    expect(rules).toContain('Disabled');
  });
});
