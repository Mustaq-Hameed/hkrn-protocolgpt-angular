import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BreadcrumbComponent } from './breadcrumb.component';

describe('BreadcrumbComponent', () => {
  let fixture: ComponentFixture<BreadcrumbComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BreadcrumbComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(BreadcrumbComponent);
  });

  it('links intermediate nodes and marks the last as current', () => {
    fixture.componentRef.setInput('items', [
      { label: 'Projects', route: '/projects' },
      { label: 'NCT-04821', route: '/projects/1' },
      { label: 'Synopsis' },
    ]);
    fixture.detectChanges();
    const links = fixture.nativeElement.querySelectorAll('.pgpt-breadcrumb__link');
    const current = fixture.nativeElement.querySelector('.pgpt-breadcrumb__current');
    expect(links.length).toBe(2);
    expect(current.getAttribute('aria-current')).toBe('page');
    expect(current.textContent.trim()).toBe('Synopsis');
  });
});
