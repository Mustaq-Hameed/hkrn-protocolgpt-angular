import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { TenantService } from '@core/services/tenant.service';
import { makeDevSession } from '@core/dev/dev-session';
import { environment } from '@env/environment';

/**
 * OIDC redirect landing. In production this exchanges the authorization code
 * for tokens via Keycloak; in the backend-less dev build it seeds a session.
 */
@Component({
  selector: 'pgpt-sso-callback-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './sso-callback.page.html',
  styleUrl: './auth-centered.scss',
})
export class SsoCallbackPage implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly tenant = inject(TenantService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    if (environment.production) {
      // Token exchange handled by the OIDC client once the auth backend lands.
      return;
    }
    const { session, tenant } = makeDevSession();
    this.auth.setSession(session);
    this.tenant.setTenant(tenant);
    void this.router.navigateByUrl('/dashboard');
  }
}
