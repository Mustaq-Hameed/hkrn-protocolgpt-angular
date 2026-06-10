import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SectionNavVm } from '../../stores/authoring.store';
import { SectionNavComponent } from './section-nav.component';

const ITEMS: SectionNavVm[] = [
  { id: 'fm-study-information', group: 'front-matter', title: 'Study Information', status: 'approved', locked: false, badge: null },
  { id: 's1', number: 1, title: 'Introduction', status: 'approved', locked: false, badge: null },
  { id: 's2', number: 2, title: 'Objectives', status: 'in_review', locked: false, badge: null },
];

describe('SectionNavComponent', () => {
  let fixture: ComponentFixture<SectionNavComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [SectionNavComponent] }).compileComponents();
    fixture = TestBed.createComponent(SectionNavComponent);
    fixture.componentRef.setInput('items', ITEMS);
    fixture.componentRef.setInput('activeId', 's1');
    fixture.detectChanges();
  });

  it('splits front matter from numbered sections', () => {
    expect(fixture.nativeElement.querySelectorAll('.pgpt-section-nav__item--fm').length).toBe(1);
    expect(fixture.nativeElement.querySelectorAll('.pgpt-section-nav__icon').length).toBe(3);
  });

  it('renders status dots and active state', () => {
    expect(fixture.nativeElement.querySelector('.pgpt-section-nav__dot--in_review')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.pgpt-section-nav__item--active')).not.toBeNull();
  });

  it('emits selectSection on click', () => {
    let id = '';
    fixture.componentInstance.selectSection.subscribe((v) => (id = v));
    fixture.nativeElement.querySelectorAll('.pgpt-section-nav__item')[1].click();
    expect(id).toBe('s1');
  });

  it('emits collapse toggle', () => {
    let toggled = false;
    fixture.componentInstance.toggleCollapsed.subscribe(() => (toggled = true));
    fixture.nativeElement.querySelector('.pgpt-section-nav__collapse').click();
    expect(toggled).toBeTrue();
  });

  it('locks numbered sections until the structure is created', () => {
    fixture.componentRef.setInput('structureLocked', true);
    fixture.detectChanges();
    const locked: NodeListOf<HTMLButtonElement> =
      fixture.nativeElement.querySelectorAll('.pgpt-section-nav__item--locked');
    expect(locked.length).toBe(2); // s1, s2 — front matter stays unlocked
    expect(locked[0].disabled).toBe(true);
    expect((fixture.nativeElement.querySelector('.pgpt-section-nav__item--fm') as HTMLButtonElement).disabled).toBe(false);
    expect(fixture.nativeElement.querySelector('.pgpt-section-nav__locked-hint')).not.toBeNull();
  });

  it('renders icon-only mode when collapsed', () => {
    fixture.componentRef.setInput('collapsed', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.pgpt-section-nav--collapsed')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.pgpt-section-nav__label')).toBeNull();
  });
});
