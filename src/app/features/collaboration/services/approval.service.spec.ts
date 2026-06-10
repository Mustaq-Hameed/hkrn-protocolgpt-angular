import { TestBed } from '@angular/core/testing';
import { ApprovalService } from './approval.service';

describe('ApprovalService', () => {
  let service: ApprovalService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ApprovalService);
  });

  it('counts open critiques', () => {
    expect(service.openCritiqueCount()).toBe(2);
  });

  it('resolves a critique', () => {
    service.resolveCritique('rr-1', 'cq-1');
    expect(service.openCritiqueCount()).toBe(1);
  });

  it('advances the approval chain', () => {
    service.approveStep('as-2');
    const chain = service.chain();
    expect(chain[1].status).toBe('approved');
    expect(chain[2].status).toBe('current');
  });
});
