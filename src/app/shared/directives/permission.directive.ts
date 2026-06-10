import { Directive, TemplateRef, ViewContainerRef, effect, inject, input } from '@angular/core';
import { AuthService } from '@core/services/auth.service';
import { UserRole } from '@core/models/user.model';

/**
 * Structural directive that renders its content only when the current user holds
 * one of the given roles (ARCH.md Section 7).
 *
 * Usage: `<button *appPermission="['regulatory_affairs', 'tenant_admin']">Approve</button>`
 */
@Directive({ selector: '[appPermission]' })
export class PermissionDirective {
  private readonly tpl = inject(TemplateRef<unknown>);
  private readonly vcr = inject(ViewContainerRef);
  private readonly auth = inject(AuthService);

  readonly appPermission = input.required<UserRole | readonly UserRole[]>();

  private rendered = false;

  constructor() {
    effect(() => {
      const value = this.appPermission();
      const roles = Array.isArray(value) ? value : [value as UserRole];
      const allowed = this.auth.hasAnyRole(roles);

      if (allowed && !this.rendered) {
        this.vcr.createEmbeddedView(this.tpl);
        this.rendered = true;
      } else if (!allowed && this.rendered) {
        this.vcr.clear();
        this.rendered = false;
      }
    });
  }
}
