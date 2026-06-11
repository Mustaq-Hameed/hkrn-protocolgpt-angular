import { TestBed } from '@angular/core/testing';
import { SoaService } from './soa.service';

describe('SoaService', () => {
  let service: SoaService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SoaService);
    service.load();
  });

  it('loads visits, activities and footnotes', () => {
    expect(service.visits().length).toBe(8);
    expect(service.activities().length).toBe(22);
    expect(service.footnotes().length).toBe(6);
  });

  it('toggles a cell and updates burden', () => {
    // a13|v7 is not scheduled by default, so toggling it on adds one.
    const before = service.isScheduled('a13', 'v7');
    const beforeTotal = service.totalAssessments();
    service.toggle('a13', 'v7');
    expect(service.isScheduled('a13', 'v7')).toBe(!before);
    expect(service.totalAssessments()).toBe(beforeTotal + 1);
  });

  it('computes per-visit burden', () => {
    const screening = service.burden().find((b) => b.visit.id === 'v0');
    expect(screening?.count).toBe(20);
  });
});
