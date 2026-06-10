import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Project } from '@shared/types/protocol.model';
import { ProjectCardComponent } from './project-card.component';

const PROJECT: Project = {
  id: 'p-1',
  code: 'NCT-04821',
  title: 'Adjuvant Olaparib Study',
  indication: 'Pancreatic cancer',
  therapeuticArea: 'Oncology',
  phase: 'Phase III',
  sponsor: 'Sponsor',
  status: 'in_review',
  progress: 72,
  sectionsComplete: 13,
  sectionsTotal: 18,
  owner: 'Avery Lindgren',
  updatedAt: new Date().toISOString(),
  createdAt: new Date().toISOString(),
};

describe('ProjectCardComponent', () => {
  let fixture: ComponentFixture<ProjectCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [ProjectCardComponent] }).compileComponents();
    fixture = TestBed.createComponent(ProjectCardComponent);
    fixture.componentRef.setInput('project', PROJECT);
    fixture.detectChanges();
  });

  it('renders code, title and progress', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.pgpt-project-card__code')?.textContent).toContain('NCT-04821');
    expect(el.querySelector('.pgpt-project-card__title')?.textContent).toContain('Olaparib');
    expect(el.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow')).toBe('72');
  });

  it('emits open on click and on Enter', () => {
    const opened: Project[] = [];
    fixture.componentInstance.open.subscribe((p) => opened.push(p));
    const card = fixture.nativeElement.querySelector('.pgpt-project-card');
    card.click();
    card.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(opened.length).toBe(2);
    expect(opened[0].id).toBe('p-1');
  });
});
