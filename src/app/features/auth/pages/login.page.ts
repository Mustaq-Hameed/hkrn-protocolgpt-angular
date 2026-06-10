import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { TenantService } from '@core/services/tenant.service';
import { NotificationService } from '@core/services/notification.service';
import { makeDevSession } from '@core/dev/dev-session';
import { environment } from '@env/environment';

@Component({
  selector: 'pgpt-login-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule],
  templateUrl: './login.page.html',
  styleUrl: './login.page.scss',
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly tenant = inject(TenantService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly notify = inject(NotificationService);

  protected readonly submitting = signal(false);
  protected readonly isDev = !environment.production;

  protected readonly form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(8)],
    }),
  });

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.completeSignIn();
  }

  protected continueWithSso(): void {
    this.completeSignIn();
  }

  protected showError(control: 'email' | 'password'): boolean {
    const c = this.form.controls[control];
    return c.invalid && (c.dirty || c.touched);
  }

  private completeSignIn(): void {
    this.submitting.set(true);

    if (environment.production) {
      // Production hands off to the Keycloak OIDC flow (wired with the auth backend).
      this.notify.info('Redirecting to single sign-on…');
      return;
    }

    // DEV: seed a local session so the authenticated shell is reviewable.
    const { session, tenant } = makeDevSession();
    this.auth.setSession(session);
    this.tenant.setTenant(tenant);
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? '/dashboard';
    void this.router.navigateByUrl(returnUrl);
  }
}
