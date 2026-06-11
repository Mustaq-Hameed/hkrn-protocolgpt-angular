import { ChangeDetectionStrategy, Component, computed, inject, output } from '@angular/core';
import { AuthService } from '@core/services/auth.service';
import { LayoutService } from '@core/services/layout.service';
import { NotificationBellComponent } from '@shared/components/notification-bell/notification-bell.component';

/** Global application top bar — frosted, sticky, hosts search + chrome controls. */
@Component({
  selector: 'pgpt-topbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NotificationBellComponent],
  templateUrl: './topbar.component.html',
  styleUrl: './topbar.component.scss',
})
export class TopbarComponent {
  private readonly auth = inject(AuthService);
  private readonly layout = inject(LayoutService);

  /** Emitted when the hamburger is used (mobile sidebar toggle). */
  readonly menuToggle = output<void>();

  protected readonly user = this.auth.currentUser;
  protected readonly isDark = this.layout.isDark;

  protected readonly initials = computed(() => {
    const u = this.user();
    if (!u) {
      return '–';
    }
    return `${u.firstName.charAt(0)}${u.lastName.charAt(0)}`.toUpperCase();
  });

  protected toggleTheme(): void {
    this.layout.toggleTheme();
  }
}
