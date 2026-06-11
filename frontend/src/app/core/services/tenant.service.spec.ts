import { TestBed } from '@angular/core/testing';
import { TenantService } from './tenant.service';
import { Tenant } from '../models/tenant.model';

const TENANT: Tenant = {
  id: 't-1',
  name: 'Karithera Sponsor A',
  slug: 'sponsor-a',
  part11Enabled: true,
};

describe('TenantService', () => {
  let service: TenantService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TenantService);
  });

  it('has no tenant initially', () => {
    expect(service.current()).toBeNull();
    expect(service.tenantId()).toBeNull();
    expect(service.isPart11Enabled()).toBe(false);
  });

  it('exposes tenant id and part 11 flag once set', () => {
    service.setTenant(TENANT);
    expect(service.tenantId()).toBe('t-1');
    expect(service.isPart11Enabled()).toBe(true);
  });

  it('clears the tenant', () => {
    service.setTenant(TENANT);
    service.clear();
    expect(service.current()).toBeNull();
  });
});
