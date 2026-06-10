import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminPage } from './admin.page';

describe('AdminPage', () => {
  let fixture: ComponentFixture<AdminPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminPage],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(AdminPage);
    fixture.detectChanges();
  });

  it('lists tenant members', () => {
    expect(fixture.nativeElement.querySelectorAll('.pgpt-admin__table tbody tr').length).toBe(6);
  });

  it('humanizes role labels', () => {
    expect(fixture.componentInstance['roleLabel']('regulatory_affairs')).toBe('regulatory affairs');
  });
});
