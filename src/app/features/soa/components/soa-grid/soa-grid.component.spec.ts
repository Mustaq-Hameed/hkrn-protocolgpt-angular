import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SoaService } from '../../services/soa.service';
import { SoaGridComponent } from './soa-grid.component';

describe('SoaGridComponent', () => {
  let fixture: ComponentFixture<SoaGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [SoaGridComponent] }).compileComponents();
    TestBed.inject(SoaService).load();
    fixture = TestBed.createComponent(SoaGridComponent);
    fixture.detectChanges();
  });

  it('renders one row per activity and a header row', () => {
    expect(fixture.nativeElement.querySelector('pgpt-soa-header-row')).not.toBeNull();
    expect(fixture.nativeElement.querySelectorAll('pgpt-soa-activity-row').length).toBe(22);
  });

  it('toggles a cell through the service', () => {
    const soa = TestBed.inject(SoaService);
    const before = soa.totalAssessments();
    fixture.componentInstance['onToggle']('a10', 'v2');
    expect(soa.totalAssessments()).not.toBe(before);
  });
});
