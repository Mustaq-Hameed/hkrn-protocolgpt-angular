import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { DashboardPage } from './dashboard.page';

describe('DashboardPage', () => {
  let fixture: ComponentFixture<DashboardPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DashboardPage],
      providers: [provideHttpClient(), provideRouter([])],
    }).compileComponents();

    TestBed.inject(AuthService).setSession({
      accessToken: 't',
      expiresAt: Date.now() + 60_000,
      mfaVerified: true,
      user: {
        id: 'u',
        email: 'a@k.com',
        firstName: 'Avery',
        lastName: 'L',
        displayName: 'Avery L',
        roles: ['regulatory_affairs'],
        tenantId: 't',
        mfaEnabled: true,
      },
    });
    fixture = TestBed.createComponent(DashboardPage);
  });

  it('greets the user by first name', () => {
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.pgpt-dash-banner__title').textContent).toContain(
      'Avery',
    );
  });

  it('renders stat cards and recent projects after load', fakeAsync(() => {
    fixture.detectChanges(); // ngOnInit triggers load
    tick(450);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.pgpt-dash-stat').length).toBe(4);
    expect(
      fixture.nativeElement.querySelectorAll('pgpt-project-card').length,
    ).toBeGreaterThan(0);
  }));
});
