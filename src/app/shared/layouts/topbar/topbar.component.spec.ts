import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuthService } from '@core/services/auth.service';
import { LayoutService } from '@core/services/layout.service';
import { TopbarComponent } from './topbar.component';

describe('TopbarComponent', () => {
  let fixture: ComponentFixture<TopbarComponent>;
  let auth: AuthService;
  let layout: LayoutService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TopbarComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(TopbarComponent);
    auth = TestBed.inject(AuthService);
    layout = TestBed.inject(LayoutService);
  });

  it('shows a placeholder avatar when signed out', () => {
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.pgpt-topbar__avatar').textContent.trim()).toBe('–');
  });

  it('derives initials and name from the current user', () => {
    auth.setSession({
      accessToken: 't',
      expiresAt: Date.now() + 60_000,
      mfaVerified: true,
      user: {
        id: 'u1',
        email: 'r@k.com',
        firstName: 'Reza',
        lastName: 'Khan',
        displayName: 'Reza Khan',
        roles: ['regulatory_affairs'],
        tenantId: 't1',
        mfaEnabled: true,
      },
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.pgpt-topbar__avatar').textContent.trim()).toBe('RK');
    expect(fixture.nativeElement.querySelector('.pgpt-topbar__user-name').textContent).toContain(
      'Reza Khan',
    );
  });

  it('emits menuToggle from the hamburger', () => {
    fixture.detectChanges();
    let count = 0;
    fixture.componentInstance.menuToggle.subscribe(() => (count += 1));
    fixture.nativeElement.querySelector('.pgpt-topbar__menu').click();
    expect(count).toBe(1);
  });

  it('toggles theme via the layout service', () => {
    fixture.detectChanges();
    expect(layout.isDark()).toBe(false);
    fixture.nativeElement.querySelectorAll('.pgpt-topbar__icon-btn')[0].click();
    expect(layout.isDark()).toBe(true);
  });
});
