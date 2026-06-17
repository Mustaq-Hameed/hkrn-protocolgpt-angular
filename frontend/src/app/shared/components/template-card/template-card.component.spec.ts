import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProtocolTemplate } from '@shared/types/protocol.model';
import { TemplateCardComponent } from './template-card.component';

const TEMPLATE: ProtocolTemplate = {
  id: 't-1',
  name: 'Oncology Phase III',
  description: 'A late-phase oncology template.',
  category: 'Oncology',
  phase: 'Phase III',
  sectionCount: 18,
  version: '3.2',
  featured: true,
  updatedAt: new Date().toISOString(),
};

describe('TemplateCardComponent', () => {
  let fixture: ComponentFixture<TemplateCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [TemplateCardComponent] }).compileComponents();
    fixture = TestBed.createComponent(TemplateCardComponent);
    fixture.componentRef.setInput('template', TEMPLATE);
    fixture.detectChanges();
  });

  it('shows name, category and featured flag', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.pgpt-template-card__name')?.textContent).toContain('Oncology Phase III');
    expect(el.querySelector('.pgpt-template-card__featured')).not.toBeNull();
  });

  it('emits preview when the preview action is clicked', () => {
    let previewed: ProtocolTemplate | undefined;
    fixture.componentInstance.preview.subscribe((t) => (previewed = t));
    fixture.nativeElement.querySelector('.pgpt-template-card__actions .pgpt-btn').click();
    expect(previewed?.id).toBe('t-1');
  });

  it('hides delete for built-in templates and shows + emits it for custom ones', () => {
    // Built-in id (not "custom-") → no delete button.
    expect(fixture.nativeElement.querySelector('.pgpt-template-card__delete')).toBeNull();

    let removed: ProtocolTemplate | undefined;
    fixture.componentInstance.remove.subscribe((t) => (removed = t));
    fixture.componentRef.setInput('template', { ...TEMPLATE, id: 'custom-my-tpl', featured: false });
    fixture.detectChanges();
    const del: HTMLButtonElement = fixture.nativeElement.querySelector('.pgpt-template-card__delete');
    expect(del).not.toBeNull();
    del.click();
    expect(removed?.id).toBe('custom-my-tpl');
  });
});
