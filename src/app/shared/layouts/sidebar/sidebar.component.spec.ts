import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SidebarComponent } from './sidebar.component';

describe('SidebarComponent', () => {
  let fixture: ComponentFixture<SidebarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(SidebarComponent);
  });

  it('renders all primary nav links when expanded', () => {
    fixture.componentRef.setInput('collapsed', false);
    fixture.detectChanges();
    const links: HTMLElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('.pgpt-sidebar__link'),
    );
    const labels = links.map((l) => l.textContent?.trim());
    expect(labels).toEqual(
      jasmine.arrayContaining([
        'Dashboard',
        'Projects',
        'Templates',
        'Protocol Sections',
      ]),
    );
  });

  it('hides labels and the group heading when collapsed', () => {
    fixture.componentRef.setInput('collapsed', true);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.pgpt-sidebar__label')).toBeNull();
    expect(fixture.nativeElement.querySelector('.pgpt-sidebar__group-label')).toBeNull();
    expect(fixture.nativeElement.querySelector('.pgpt-sidebar--collapsed')).not.toBeNull();
  });

  it('emits toggle when the collapse control is clicked', () => {
    fixture.detectChanges();
    let toggled = 0;
    fixture.componentInstance.toggleCollapse.subscribe(() => (toggled += 1));
    fixture.nativeElement.querySelector('.pgpt-sidebar__collapse').click();
    expect(toggled).toBe(1);
  });
});
