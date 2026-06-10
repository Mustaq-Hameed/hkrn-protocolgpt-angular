import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuditService } from '@core/services/audit.service';
import { AuditClickDirective } from './audit-click.directive';

@Component({
  imports: [AuditClickDirective],
  template: `<button appAuditClick="Exported protocol" auditTarget="NCT-04821" class="x">Export</button>`,
})
class HostComponent {}

describe('AuditClickDirective', () => {
  let fixture: ComponentFixture<HostComponent>;
  let audit: AuditService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
    audit = TestBed.inject(AuditService);
    fixture.detectChanges();
  });

  it('records an audit event on click', () => {
    const before = audit.count();
    fixture.nativeElement.querySelector('.x').click();
    expect(audit.count()).toBe(before + 1);
    expect(audit.events()[0].action).toBe('Exported protocol');
    expect(audit.events()[0].target).toBe('NCT-04821');
  });
});
