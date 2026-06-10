import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FieldDef, FieldValue, RepeaterRow } from '../../models/protocol-template.model';
import { FieldRendererComponent } from './field-renderer.component';

describe('FieldRendererComponent', () => {
  let fixture: ComponentFixture<FieldRendererComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [FieldRendererComponent] }).compileComponents();
    fixture = TestBed.createComponent(FieldRendererComponent);
  });

  function setField(field: FieldDef, value: FieldValue = null): void {
    fixture.componentRef.setInput('field', field);
    fixture.componentRef.setInput('value', value);
    fixture.detectChanges();
  }

  it('renders a text input and emits on change', () => {
    setField({ id: 'f1', label: 'Protocol Title', type: 'text' });
    let emitted: FieldValue | undefined;
    fixture.componentInstance.valueChange.subscribe((v) => (emitted = v));
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input');
    input.value = 'ACME-001';
    input.dispatchEvent(new Event('input'));
    expect(emitted).toBe('ACME-001');
    expect(fixture.nativeElement.querySelector('.pgpt-field__label').textContent).toContain(
      'Protocol Title',
    );
  });

  it('renders select options and emits the chosen value', () => {
    setField({ id: 'f2', label: 'Study Phase', type: 'select', options: ['Phase 1', 'Phase 2'] });
    const select: HTMLSelectElement = fixture.nativeElement.querySelector('select');
    expect(select.querySelectorAll('option').length).toBe(3); // placeholder + 2
    let emitted: FieldValue | undefined;
    fixture.componentInstance.valueChange.subscribe((v) => (emitted = v));
    select.value = 'Phase 2';
    select.dispatchEvent(new Event('change'));
    expect(emitted).toBe('Phase 2');
  });

  it('toggles a boolean field', () => {
    setField({ id: 'f3', label: 'Separate Consent Required', type: 'boolean' }, false);
    let emitted: FieldValue | undefined;
    fixture.componentInstance.valueChange.subscribe((v) => (emitted = v));
    fixture.nativeElement.querySelector('.pgpt-switch').click();
    expect(emitted).toBe(true);
  });

  it('parses number input', () => {
    setField({ id: 'f4', label: 'Total Enrollment', type: 'number', units: 'subjects' }, null);
    let emitted: FieldValue | undefined;
    fixture.componentInstance.valueChange.subscribe((v) => (emitted = v));
    const input: HTMLInputElement = fixture.nativeElement.querySelector('input[type="number"]');
    input.value = '120';
    input.dispatchEvent(new Event('input'));
    expect(emitted).toBe(120);
    expect(fixture.nativeElement.querySelector('.pgpt-field-r__units').textContent).toContain(
      'subjects',
    );
  });

  it('adds and removes repeater rows', () => {
    setField(
      {
        id: 'f5',
        label: 'Inclusion Criteria',
        type: 'repeater',
        repeaterStyle: 'numbered',
        rowFields: [{ id: 'criterion', label: 'Criterion', type: 'textarea' }],
      },
      [],
    );
    const emissions: FieldValue[] = [];
    fixture.componentInstance.valueChange.subscribe((v) => emissions.push(v));

    fixture.nativeElement.querySelector('.pgpt-rep__add').click();
    const added = emissions.at(-1) as RepeaterRow[];
    expect(added.length).toBe(1);
    expect(added[0]).toEqual({ criterion: '' });

    // Re-render with the new row, then remove it.
    fixture.componentRef.setInput('value', added);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.pgpt-rep__remove').click();
    expect((emissions.at(-1) as RepeaterRow[]).length).toBe(0);
  });
});
