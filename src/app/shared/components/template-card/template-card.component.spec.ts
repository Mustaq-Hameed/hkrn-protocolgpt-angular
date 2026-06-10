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

  it('emits use when the action is clicked', () => {
    let used: ProtocolTemplate | undefined;
    fixture.componentInstance.use.subscribe((t) => (used = t));
    fixture.nativeElement.querySelector('.pgpt-btn').click();
    expect(used?.id).toBe('t-1');
  });
});
