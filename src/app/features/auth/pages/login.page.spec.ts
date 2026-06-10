import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { LoginPage } from './login.page';

describe('LoginPage', () => {
  let fixture: ComponentFixture<LoginPage>;
  let auth: AuthService;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(LoginPage);
    auth = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('does not authenticate when the form is invalid', () => {
    fixture.nativeElement.querySelector('.pgpt-login__submit').click();
    expect(auth.isAuthenticated()).toBe(false);
  });

  it('seeds a dev session and navigates on valid submit', () => {
    const navSpy = spyOn(router, 'navigateByUrl');
    fixture.componentInstance['form'].setValue({
      email: 'contact@karithera.com',
      password: 'supersecret',
    });
    fixture.nativeElement.querySelector('.pgpt-login__submit').click();
    expect(auth.isAuthenticated()).toBe(true);
    expect(navSpy).toHaveBeenCalledWith('/dashboard');
  });
});
