import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { SsoCallbackPage } from './sso-callback.page';

describe('SsoCallbackPage', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SsoCallbackPage],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('establishes a session and routes to the dashboard (dev flow)', () => {
    const nav = spyOn(TestBed.inject(Router), 'navigateByUrl');
    const fixture = TestBed.createComponent(SsoCallbackPage);
    fixture.detectChanges(); // triggers ngOnInit
    expect(TestBed.inject(AuthService).isAuthenticated()).toBe(true);
    expect(nav).toHaveBeenCalledWith('/dashboard');
  });
});
