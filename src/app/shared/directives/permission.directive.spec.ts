import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuthService } from '@core/services/auth.service';
import { UserRole } from '@core/models/user.model';
import { PermissionDirective } from './permission.directive';

@Component({
  imports: [PermissionDirective],
  template: `<button *appPermission="['regulatory_affairs']" class="approve">Approve</button>`,
})
class HostComponent {}

function signInWith(roles: UserRole[]): void {
  TestBed.inject(AuthService).setSession({
    accessToken: 't',
    expiresAt: Date.now() + 60_000,
    mfaVerified: true,
    user: {
      id: 'u',
      email: 'e@k.com',
      firstName: 'A',
      lastName: 'B',
      displayName: 'A B',
      roles,
      tenantId: 't',
      mfaEnabled: true,
    },
  });
}

describe('PermissionDirective', () => {
  let fixture: ComponentFixture<HostComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [HostComponent] }).compileComponents();
    fixture = TestBed.createComponent(HostComponent);
  });

  it('hides content when the user lacks the role', () => {
    signInWith(['medical_writer']);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.approve')).toBeNull();
  });

  it('shows content when the user has the role', () => {
    signInWith(['regulatory_affairs']);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.approve')).not.toBeNull();
  });
});
