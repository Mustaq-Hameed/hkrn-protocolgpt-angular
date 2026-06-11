import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TemplateCreateModalComponent } from './template-create-modal.component';
import { NewTemplateInput } from '@stores/template.store';

describe('TemplateCreateModalComponent', () => {
  let fixture: ComponentFixture<TemplateCreateModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TemplateCreateModalComponent] }).compileComponents();
    fixture = TestBed.createComponent(TemplateCreateModalComponent);
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
  });

  it('renders the dialog when open', () => {
    expect(fixture.nativeElement.querySelector('.pgpt-tcreate__dialog')).not.toBeNull();
  });

  it('does not emit until a valid name is entered', () => {
    let emitted: NewTemplateInput | undefined;
    fixture.componentInstance.created.subscribe((v) => (emitted = v));
    fixture.nativeElement.querySelector('button[type="submit"]').click();
    expect(emitted).toBeUndefined(); // name required
  });

  it('emits the new template input on submit and closes', () => {
    let emitted: NewTemplateInput | undefined;
    fixture.componentInstance.created.subscribe((v) => (emitted = v));
    const name: HTMLInputElement = fixture.nativeElement.querySelector('#tcreate-name');
    name.value = 'Ophthalmology Template';
    name.dispatchEvent(new Event('input'));
    const desc: HTMLTextAreaElement = fixture.nativeElement.querySelector('#tcreate-description');
    desc.value = 'For eye studies.';
    desc.dispatchEvent(new Event('input'));
    fixture.nativeElement.querySelector('button[type="submit"]').click();
    expect(emitted?.name).toBe('Ophthalmology Template');
    expect(emitted?.category).toBe('Standard');
    expect(fixture.componentInstance.open()).toBe(false);
  });

  it('emits cancelled on Cancel', () => {
    let cancelled = false;
    fixture.componentInstance.cancelled.subscribe(() => (cancelled = true));
    fixture.nativeElement.querySelector('.pgpt-tcreate__actions .pgpt-btn--ghost').click();
    expect(cancelled).toBe(true);
    expect(fixture.componentInstance.open()).toBe(false);
  });
});
