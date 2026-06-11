import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NotificationService } from '@core/services/notification.service';

/**
 * Renders the global notification queue as stacked toasts. Lives once in the
 * Shell. Uses an `aria-live` region so screen readers announce new toasts
 * (ARCH.md Rule 6.3).
 */
@Component({
  selector: 'pgpt-toast-host',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './toast-host.component.html',
  styleUrl: './toast-host.component.scss',
})
export class ToastHostComponent {
  private readonly notifications = inject(NotificationService);
  protected readonly items = this.notifications.items;

  protected dismiss(id: string): void {
    this.notifications.dismiss(id);
  }
}
