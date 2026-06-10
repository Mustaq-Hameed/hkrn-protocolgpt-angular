import { TestBed } from '@angular/core/testing';
import { AuditService } from './audit.service';

describe('AuditService', () => {
  let service: AuditService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuditService);
  });

  it('starts with seeded history', () => {
    expect(service.count()).toBeGreaterThan(0);
  });

  it('prepends new events', () => {
    const before = service.count();
    service.record('Section locked', 'NCT-04821 · Population');
    expect(service.count()).toBe(before + 1);
    expect(service.events()[0].action).toBe('Section locked');
    expect(service.events()[0].actor).toBe('System');
  });
});
