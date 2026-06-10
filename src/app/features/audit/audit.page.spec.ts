import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuditService } from '@core/services/audit.service';
import { AuditPage } from './audit.page';

describe('AuditPage', () => {
  let fixture: ComponentFixture<AuditPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AuditPage],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(AuditPage);
    fixture.detectChanges();
  });

  it('renders the seeded audit events as table rows', () => {
    const rows = fixture.nativeElement.querySelectorAll('.pgpt-audit__table tbody tr');
    expect(rows.length).toBe(TestBed.inject(AuditService).count());
  });

  it('filters events by query', () => {
    fixture.componentInstance['query'].set('approved');
    fixture.detectChanges();
    const rows = fixture.nativeElement.querySelectorAll('.pgpt-audit__table tbody tr');
    expect(rows.length).toBe(1);
  });
});
