import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { MfaPromptPage } from './mfa-prompt.page';

describe('MfaPromptPage', () => {
  let fixture: ComponentFixture<MfaPromptPage>;
  let auth: AuthService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MfaPromptPage],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(MfaPromptPage);
    auth = TestBed.inject(AuthService);
    // MFA is challenged after sign-in, so a session already exists.
    auth.setSession({
      accessToken: 't',
      expiresAt: Date.now() + 60_000,
      mfaVerified: false,
      user: {
        id: 'u',
        email: 'e@k.com',
        firstName: 'A',
        lastName: 'B',
        displayName: 'A B',
        roles: ['regulatory_affairs'],
        tenantId: 't',
        mfaEnabled: true,
      },
    });
    fixture.detectChanges();
  });

  it('rejects a non-numeric / short code', () => {
    fixture.componentInstance['form'].setValue({ code: '12' });
    fixture.nativeElement.querySelector('.pgpt-btn').click();
    expect(auth.isMfaVerified()).toBe(false);
  });

  it('marks MFA verified and navigates on a valid 6-digit code', () => {
    const nav = spyOn(TestBed.inject(Router), 'navigateByUrl');
    fixture.componentInstance['form'].setValue({ code: '123456' });
    fixture.nativeElement.querySelector('.pgpt-btn').click();
    expect(auth.isMfaVerified()).toBe(true);
    expect(nav).toHaveBeenCalledWith('/dashboard');
  });
});
